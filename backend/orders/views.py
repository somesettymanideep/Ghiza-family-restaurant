import math
import uuid
from datetime import timedelta
from django.utils import timezone
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from rest_framework import serializers, viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from accounts.models import User
from accounts.permissions import IsManagerOrOwner, IsKitchenOrStaff
from settings_app.models import RestaurantSettings, AuditLog
from delivery.tasks import book_delivery_rider
from .models import Order, OrderItem, OrderStatusHistory, generate_pickup_code


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    )
    return round(2 * r * math.asin(math.sqrt(a)), 2)


def broadcast_order_event(event_type: str, payload: dict):
    try:
        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)(
                "staff_live_orders",
                {"type": "order_update", "event": event_type, "data": payload},
            )
    except Exception:
        pass


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id", "dish_name", "portion_label", "spice_level",
            "addons_text", "kitchen_notes", "quantity", "unit_price", "line_total",
        ]


class KitchenOrderItemSerializer(serializers.ModelSerializer):
    """STRICT: Never exposes prices to Kitchen Display."""
    class Meta:
        model = OrderItem
        fields = ["id", "dish_name", "portion_label", "spice_level", "addons_text", "kitchen_notes", "quantity"]


class KitchenOrderSerializer(serializers.ModelSerializer):
    """STRICT: Never exposes money or customer phone numbers to Kitchen Display."""
    items = KitchenOrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "order_number", "order_type", "status", "is_scheduled",
            "scheduled_for", "prep_minutes", "customer_notes", "items", "created_at",
        ]


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ["status", "note", "created_at"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    history = OrderStatusHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = "__all__"


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.prefetch_related("items", "history")
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action in ("create", "track"):
            return [AllowAny()]
        if self.action == "kitchen_tickets":
            return [IsKitchenOrStaff()]
        if self.action in ("accept", "reject", "mark_ready", "verify_pickup", "cancel_refund"):
            return [IsManagerOrOwner()]
        return [IsAuthenticated()]

    def create(self, request, *args, **kwargs):
        cfg = RestaurantSettings.get_solo()
        if not cfg.is_open or cfg.ordering_paused:
            return Response(
                {"detail": "Ordering is currently paused or the restaurant is closed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = request.data
        order_type = data.get("order_type", Order.OrderType.DELIVERY)
        items_data = data.get("items", [])
        if not items_data:
            return Response({"detail": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        subtotal = sum(float(i["unit_price"]) * int(i["quantity"]) for i in items_data)
        if order_type == Order.OrderType.DELIVERY and subtotal < float(cfg.min_order_amount):
            return Response(
                {"detail": f"Minimum order for delivery is Rs {cfg.min_order_amount}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        distance_km = None
        delivery_fee = 0.0
        if order_type == Order.OrderType.DELIVERY:
            lat = float(data.get("delivery_lat", cfg.delivery_lat))
            lng = float(data.get("delivery_lng", cfg.delivery_lng))
            distance_km = haversine_km(float(cfg.delivery_lat), float(cfg.delivery_lng), lat, lng)
            if distance_km > float(cfg.delivery_radius_km):
                return Response(
                    {"detail": f"Address is {distance_km} km away — outside our {cfg.delivery_radius_km} km delivery radius."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            extra_km = max(0.0, distance_km - float(cfg.free_delivery_distance_km))
            delivery_fee = round(float(cfg.base_delivery_fee) + extra_km * float(cfg.per_km_delivery_fee), 2)

        is_scheduled = bool(data.get("is_scheduled", False))
        scheduled_for = None
        release_at = None
        initial_status = Order.Status.PLACED
        if is_scheduled and data.get("scheduled_for"):
            from django.utils.dateparse import parse_datetime
            scheduled_for = parse_datetime(data["scheduled_for"])
            if scheduled_for:
                if scheduled_for < timezone.now() + timedelta(minutes=cfg.min_schedule_notice_minutes):
                    return Response(
                        {"detail": f"Scheduled orders need at least {cfg.min_schedule_notice_minutes} minutes notice."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                existing = Order.objects.filter(scheduled_for=scheduled_for).exclude(
                    status__in=[Order.Status.CANCELLED, Order.Status.REJECTED]
                ).count()
                if existing >= cfg.orders_per_slot:
                    return Response({"detail": "This time slot is full. Choose another slot."}, status=status.HTTP_400_BAD_REQUEST)
                release_at = scheduled_for - timedelta(minutes=cfg.send_to_kitchen_lead_minutes)
                initial_status = Order.Status.SCHEDULED

        tax_amount = round(subtotal * float(cfg.gst_percent) / 100.0, 2)
        discount = float(data.get("discount_amount", 0))
        total = max(0.0, round(subtotal + delivery_fee + tax_amount - discount, 2))

        order = Order.objects.create(
            order_number=f"GHZ-{uuid.uuid4().hex[:4].upper()}",
            customer=request.user if request.user.is_authenticated else None,
            customer_name=data.get("customer_name", "Guest"),
            customer_phone=data.get("customer_phone", ""),
            order_type=order_type,
            status=initial_status,
            delivery_address=data.get("delivery_address", ""),
            delivery_lat=data.get("delivery_lat"),
            delivery_lng=data.get("delivery_lng"),
            distance_km=distance_km,
            is_scheduled=is_scheduled,
            scheduled_for=scheduled_for,
            release_to_kitchen_at=release_at,
            pickup_code=generate_pickup_code() if order_type == Order.OrderType.TAKEAWAY else "",
            respond_by=timezone.now() + timedelta(minutes=5),
            customer_notes=data.get("customer_notes", ""),
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            tax_amount=tax_amount,
            discount_amount=discount,
            total=total,
            payment_method=data.get("payment_method", Order.PaymentMethod.UPI),
            payment_status="PENDING" if data.get("payment_method") == Order.PaymentMethod.COD else "PAID",
        )
        for item in items_data:
            qty = int(item["quantity"])
            unit = float(item["unit_price"])
            OrderItem.objects.create(
                order=order,
                dish_name=item["dish_name"],
                portion_label=item.get("portion_label", ""),
                spice_level=item.get("spice_level", ""),
                addons_text=item.get("addons_text", ""),
                kitchen_notes=item.get("kitchen_notes", ""),
                quantity=qty,
                unit_price=unit,
                line_total=round(qty * unit, 2),
            )
        OrderStatusHistory.objects.create(order=order, status=initial_status, note="Order placed")
        broadcast_order_event("new_order", {"order_number": order.order_number, "type": order.order_type})
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["get"], url_path="kitchen-tickets")
    def kitchen_tickets(self, request):
        qs = Order.objects.filter(status__in=[Order.Status.ACCEPTED, Order.Status.PLACED]).prefetch_related("items")
        return Response(KitchenOrderSerializer(qs, many=True).data)

    @action(detail=True, methods=["post"])
    def accept(self, request, pk=None):
        order = self.get_object()
        prep = int(request.data.get("prep_minutes", 20))
        order.status = Order.Status.ACCEPTED
        order.prep_minutes = prep
        order.save(update_fields=["status", "prep_minutes", "updated_at"])
        OrderStatusHistory.objects.create(order=order, status=order.status, note=f"Accepted ({prep} min prep)")
        # Schedule rider booking slightly before food readiness
        if order.order_type == Order.OrderType.DELIVERY:
            delay_seconds = max(0, (prep - 10) * 60)
            try:
                book_delivery_rider.apply_async(args=[order.id], countdown=delay_seconds)
            except Exception:
                pass
        broadcast_order_event("order_accepted", {"order_number": order.order_number, "prep_minutes": prep})
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        order = self.get_object()
        reason = request.data.get("reason", "Item unavailable")
        order.status = Order.Status.REJECTED
        order.reject_reason = reason
        if order.payment_status == "PAID":
            order.refund_status = "INITIATED"
            order.refund_amount = order.total
        order.save()
        OrderStatusHistory.objects.create(order=order, status=order.status, note=f"Rejected: {reason}")
        AuditLog.objects.create(
            actor=request.user,
            action=AuditLog.Action.REFUND,
            target=f"Order #{order.order_number}",
            old_value="Rs 0",
            new_value=f"Rs {order.refund_amount} ({reason})",
        )
        broadcast_order_event("order_rejected", {"order_number": order.order_number})
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"], url_path="verify-pickup")
    def verify_pickup(self, request, pk=None):
        order = self.get_object()
        code = str(request.data.get("pickup_code", "")).strip()
        if order.order_type != Order.OrderType.TAKEAWAY:
            return Response({"detail": "Not a takeaway order."}, status=status.HTTP_400_BAD_REQUEST)
        if not order.pickup_code or code != order.pickup_code:
            return Response({"detail": "Invalid 4-digit pickup code."}, status=status.HTTP_400_BAD_REQUEST)
        order.status = Order.Status.COMPLETED
        order.pickup_verified_at = timezone.now()
        order.save(update_fields=["status", "pickup_verified_at", "updated_at"])
        OrderStatusHistory.objects.create(order=order, status=order.status, note=f"Pickup code {code} verified")
        broadcast_order_event("order_completed", {"order_number": order.order_number})
        return Response(OrderSerializer(order).data)
