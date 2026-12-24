from celery import shared_task
from django.utils import timezone
from .models import Order, OrderStatusHistory


@shared_task
def release_due_scheduled_orders() -> int:
    """Release held scheduled orders to the kitchen N minutes before their slot."""
    now = timezone.now()
    due = Order.objects.filter(
        status=Order.Status.SCHEDULED,
        released_to_kitchen=False,
        release_to_kitchen_at__lte=now,
    )
    count = 0
    for order in due:
        order.status = Order.Status.PLACED
        order.released_to_kitchen = True
        order.respond_by = now + timezone.timedelta(minutes=5)
        order.save(update_fields=["status", "released_to_kitchen", "respond_by", "updated_at"])
        OrderStatusHistory.objects.create(
            order=order, status=Order.Status.PLACED, note="Scheduled order released to kitchen"
        )
        count += 1
    return count
