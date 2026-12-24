import hmac
import hashlib
from django.conf import settings
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from accounts.permissions import IsManagerOrOwner
from orders.models import Order
from orders.views import broadcast_order_event
from .models import DeliveryBooking
from .adapters.factory import get_delivery_adapter


def verify_webhook_signature(body: bytes, signature: str, secret: str) -> bool:
    if not signature or not secret:
        return False
    expected = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


@api_view(["POST"])
@permission_classes([AllowAny])
def delivery_webhook(request):
    sig = request.headers.get("X-Delivery-Signature", "")
    if not verify_webhook_signature(request.body, sig, settings.DELIVERY_WEBHOOK_SECRET):
        return Response({"detail": "Invalid webhook signature."}, status=status.HTTP_403_FORBIDDEN)

    booking_id = request.data.get("booking_id", "")
    new_state = request.data.get("state", "").upper()
    booking = DeliveryBooking.objects.filter(external_booking_id=booking_id).select_related("order").first()
    if not booking:
        return Response({"detail": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)

    booking.state = new_state or booking.state
    booking.rider_name = request.data.get("rider_name", booking.rider_name)
    booking.rider_phone = request.data.get("rider_phone", booking.rider_phone)
    booking.rider_vehicle = request.data.get("rider_vehicle", booking.rider_vehicle)
    booking.proof_url = request.data.get("proof_url", booking.proof_url)
    booking.save()

    broadcast_order_event(
        "delivery_update",
        {"order_number": booking.order.order_number, "state": booking.state, "rider_name": booking.rider_name},
    )
    return Response({"ok": True, "state": booking.state})


@api_view(["POST"])
@permission_classes([IsManagerOrOwner])
def retry_booking(request, order_id):
    order = Order.objects.filter(pk=order_id).first()
    if not order:
        return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)
    adapter_name = request.data.get("adapter")
    adapter = get_delivery_adapter(adapter_name)
    res = adapter.book(order)
    booking, _ = DeliveryBooking.objects.update_or_create(
        order=order,
        defaults={
            "adapter_name": adapter.name,
            "external_booking_id": res.booking_id,
            "state": res.state,
            "quoted_cost": res.quoted_cost,
            "rider_name": res.rider_name,
            "rider_phone": res.rider_phone,
            "rider_vehicle": res.rider_vehicle,
        },
    )
    return Response({
        "booking_id": booking.external_booking_id,
        "adapter": booking.adapter_name,
        "state": booking.state,
        "quoted_cost": booking.quoted_cost,
        "rider_name": booking.rider_name,
    })
