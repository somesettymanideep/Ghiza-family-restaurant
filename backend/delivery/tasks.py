from datetime import timedelta
from celery import shared_task
from django.utils import timezone
from orders.models import Order
from .models import DeliveryBooking
from .adapters.factory import get_delivery_adapter


@shared_task
def book_delivery_rider(order_id: int, adapter_name: str | None = None) -> dict:
    order = Order.objects.filter(pk=order_id).first()
    if not order or order.order_type != Order.OrderType.DELIVERY:
        return {"skipped": True}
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
            "booking_started_at": timezone.now(),
        },
    )
    return {"booking_id": booking.external_booking_id, "state": booking.state}


@shared_task
def alert_unassigned_riders() -> int:
    """Alert the dashboard if a delivery booking has no rider assigned after 10 minutes."""
    cutoff = timezone.now() - timedelta(minutes=10)
    stuck = DeliveryBooking.objects.filter(
        state=DeliveryBooking.State.SEARCHING,
        booking_started_at__lte=cutoff,
        alerted_at__isnull=True,
    )
    count = 0
    for booking in stuck:
        booking.state = DeliveryBooking.State.NO_RIDER_ALERT
        booking.alerted_at = timezone.now()
        booking.save(update_fields=["state", "alerted_at", "updated_at"])
        from orders.views import broadcast_order_event
        broadcast_order_event(
            "no_rider_alert",
            {"order_number": booking.order.order_number, "adapter": booking.adapter_name},
        )
        count += 1
    return count
