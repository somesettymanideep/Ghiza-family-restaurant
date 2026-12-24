from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=80, unique=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="items")
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    base_price = models.DecimalField(max_digits=8, decimal_places=2)
    is_veg = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    image_url = models.CharField(max_length=255, blank=True)
    tax_rate = models.DecimalField(max_digits=4, decimal_places=2, default=5.00)
    available_hours = models.CharField(max_length=120, blank=True, default="Daily, 12:00 PM – 11:30 PM")
    sort_order = models.PositiveSmallIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["category__sort_order", "sort_order", "name"]

    def __str__(self):
        return self.name


class PortionOption(models.Model):
    item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name="portions")
    label = models.CharField(max_length=60)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    is_default = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.item.name} — {self.label} (Rs {self.price})"


class AddOn(models.Model):
    item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name="addons")
    label = models.CharField(max_length=80)
    price = models.DecimalField(max_digits=8, decimal_places=2)

    def __str__(self):
        return f"{self.label} (+Rs {self.price})"
