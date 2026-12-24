from django.db import models
from orders.models import Order


class DeliveryBooking(models.Model):
    class State(models.TextChoices):
        PENDING = "PENDING", "Pending"
        SEARCHING = "SEARCHING", "Searching for rider"
        ASSIGNED = "ASSIGNED", "Rider assigned"
        PICKED_UP = "PICKED_UP", "Picked up"
        DELIVERED = "DELIVERED", "Delivered"
        NO_RIDER_ALERT = "NO_RIDER_ALERT", "No rider found (10 min alert)"
        CANCELLED = "CANCELLED", "Cancelled"

    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="delivery_booking")
    adapter_name = models.CharField(max_length=32, default="mock")
    external_booking_id = models.CharField(max_length=120, blank=True)
    state = models.CharField(max_length=24, choices=State.choices, default=State.PENDING)
    quoted_cost = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    rider_name = models.CharField(max_length=120, blank=True)
    rider_phone = models.CharField(max_length=24, blank=True)
    rider_vehicle = models.CharField(max_length=40, blank=True)
    proof_url = models.CharField(max_length=255, blank=True)
    booking_started_at = models.DateTimeField(null=True, blank=True)
    alerted_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Delivery for #{self.order.order_number} [{self.adapter_name}] — {self.state}"
