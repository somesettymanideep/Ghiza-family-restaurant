from django.db import models
from django.conf import settings


class RestaurantSettings(models.Model):
    class AdapterChoice(models.TextChoices):
        MOCK = "mock", "Mock Adapter (Testing)"
        AGGREGATOR = "aggregator", "Aggregator API (Shadowfax / Porter)"
        OWN_RIDER = "own_rider", "Own Rider Fleet (Manual)"

    name = models.CharField(max_length=150, default="Ghiza Family Restaurant & Arabian Mandi")
    address = models.CharField(
        max_length=255,
        default="40-1-128, MG Road, Near Benz Circle, Labbipet, Vijayawada 520010",
    )
    phone = models.CharField(max_length=30, default="+91 866 248 9120")
    fssai_number = models.CharField(max_length=32, default="10124006000842")
    is_open = models.BooleanField(default=True)
    ordering_paused = models.BooleanField(default=False)
    paused_reason = models.CharField(max_length=200, blank=True)

    # Delivery settings
    delivery_lat = models.DecimalField(max_digits=9, decimal_places=6, default=16.5062)
    delivery_lng = models.DecimalField(max_digits=9, decimal_places=6, default=80.6480)
    delivery_radius_km = models.DecimalField(max_digits=5, decimal_places=2, default=7.00)
    min_order_amount = models.DecimalField(max_digits=8, decimal_places=2, default=250.00)
    base_delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=40.00)
    per_km_delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=8.00)
    free_delivery_distance_km = models.DecimalField(max_digits=5, decimal_places=2, default=3.00)

    # Taxes & takeaway
    gst_percent = models.DecimalField(max_digits=4, decimal_places=2, default=5.00)
    takeaway_prep_minutes = models.PositiveSmallIntegerField(default=20)

    # Scheduling
    slot_start_hour = models.PositiveSmallIntegerField(default=12)
    slot_end_hour = models.PositiveSmallIntegerField(default=23)
    slot_length_minutes = models.PositiveSmallIntegerField(default=30)
    orders_per_slot = models.PositiveSmallIntegerField(default=6)
    min_schedule_notice_minutes = models.PositiveSmallIntegerField(default=30)
    send_to_kitchen_lead_minutes = models.PositiveSmallIntegerField(default=25)

    # Delivery partner adapter selection
    active_delivery_adapter = models.CharField(
        max_length=20, choices=AdapterChoice.choices, default=AdapterChoice.MOCK
    )

    updated_at = models.DateTimeField(auto_now=True)

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Holiday(models.Model):
    date = models.DateField(unique=True)
    reason = models.CharField(max_length=160)

    def __str__(self):
        return f"{self.date}: {self.reason}"


class AuditLog(models.Model):
    class Action(models.TextChoices):
        PRICE_CHANGE = "PRICE_CHANGE", "Price changed"
        AVAILABILITY_CHANGE = "AVAILABILITY_CHANGE", "Availability changed"
        REFUND = "REFUND", "Refund issued"
        SETTINGS_CHANGE = "SETTINGS_CHANGE", "Settings changed"
        STAFF_CHANGE = "STAFF_CHANGE", "Staff changed"

    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="audit_logs"
    )
    action = models.CharField(max_length=32, choices=Action.choices)
    target = models.CharField(max_length=120)
    old_value = models.TextField(blank=True)
    new_value = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} on {self.target} at {self.created_at:%Y-%m-%d %H:%M}"
