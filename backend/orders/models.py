import random
from django.db import models
from django.conf import settings


def generate_pickup_code() -> str:
    return f"{random.randint(1000, 9999)}"


class Order(models.Model):
    class OrderType(models.TextChoices):
        DELIVERY = "DELIVERY", "Delivery"
        TAKEAWAY = "TAKEAWAY", "Takeaway"

    class Status(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled (Held)"
        PLACED = "PLACED", "Placed (New)"
        ACCEPTED = "ACCEPTED", "Accepted / Preparing"
        READY = "READY", "Ready"
        OUT_FOR_DELIVERY = "OUT_FOR_DELIVERY", "Out for delivery"
        COMPLETED = "COMPLETED", "Completed"
        REJECTED = "REJECTED", "Rejected"
        CANCELLED = "CANCELLED", "Cancelled"

    class PaymentMethod(models.TextChoices):
        UPI = "UPI", "UPI"
        CARD = "CARD", "Card"
        COD = "COD", "Cash on Delivery"

    order_number = models.CharField(max_length=20, unique=True, db_index=True)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="orders"
    )
    customer_name = models.CharField(max_length=120)
    customer_phone = models.CharField(max_length=20)
    order_type = models.CharField(max_length=16, choices=OrderType.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PLACED, db_index=True)

    # Delivery address & distance
    delivery_address = models.TextField(blank=True)
    delivery_lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    delivery_lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    distance_km = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    # Scheduling
    is_scheduled = models.BooleanField(default=False)
    scheduled_for = models.DateTimeField(null=True, blank=True, db_index=True)
    release_to_kitchen_at = models.DateTimeField(null=True, blank=True, db_index=True)
    released_to_kitchen = models.BooleanField(default=False)

    # Takeaway pickup code
    pickup_code = models.CharField(max_length=4, blank=True)
    pickup_verified_at = models.DateTimeField(null=True, blank=True)

    # Kitchen prep & respond deadline
    prep_minutes = models.PositiveSmallIntegerField(default=20)
    respond_by = models.DateTimeField(null=True, blank=True)
    reject_reason = models.CharField(max_length=160, blank=True)
    customer_notes = models.TextField(blank=True)

    # Financials (hidden on Kitchen Display serializer!)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    payment_method = models.CharField(max_length=16, choices=PaymentMethod.choices, default=PaymentMethod.UPI)
    payment_status = models.CharField(max_length=20, default="PAID")
    payment_reference = models.CharField(max_length=100, blank=True)
    refund_status = models.CharField(max_length=40, blank=True)
    refund_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"#{self.order_number} ({self.order_type} — {self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    dish_name = models.CharField(max_length=120)
    portion_label = models.CharField(max_length=60, blank=True)
    spice_level = models.CharField(max_length=20, blank=True)
    addons_text = models.CharField(max_length=255, blank=True)
    kitchen_notes = models.CharField(max_length=255, blank=True)
    quantity = models.PositiveSmallIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    line_total = models.DecimalField(max_digits=10, decimal_places=2)


class OrderStatusHistory(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="history")
    status = models.CharField(max_length=24)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
