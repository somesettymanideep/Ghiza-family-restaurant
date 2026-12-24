from rest_framework import serializers, viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from accounts.permissions import IsManagerOrOwner
from settings_app.models import AuditLog
from .models import Category, MenuItem, PortionOption, AddOn


class PortionOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortionOption
        fields = ["id", "label", "price", "is_default"]


class AddOnSerializer(serializers.ModelSerializer):
    class Meta:
        model = AddOn
        fields = ["id", "label", "price"]


class MenuItemSerializer(serializers.ModelSerializer):
    portions = PortionOptionSerializer(many=True, read_only=True)
    addons = AddOnSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = MenuItem
        fields = [
            "id", "category", "category_name", "name", "description", "base_price",
            "is_veg", "is_available", "image_url", "tax_rate", "available_hours",
            "portions", "addons",
        ]


class CategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "sort_order", "is_active", "items"]


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True).prefetch_related("items__portions", "items__addons")
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return []
        return [IsManagerOrOwner()]


class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.select_related("category").prefetch_related("portions", "addons")
    serializer_class = MenuItemSerializer
    filterset_fields = ["category", "is_veg", "is_available"]
    search_fields = ["name", "description"]

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return []
        return [IsManagerOrOwner()]

    def perform_update(self, serializer):
        instance = self.get_object()
        old_price = instance.base_price
        old_avail = instance.is_available
        updated = serializer.save()
        if old_price != updated.base_price:
            AuditLog.objects.create(
                actor=self.request.user if self.request.user.is_authenticated else None,
                action=AuditLog.Action.PRICE_CHANGE,
                target=updated.name,
                old_value=f"Rs {old_price}",
                new_value=f"Rs {updated.base_price}",
            )
        if old_avail != updated.is_available:
            AuditLog.objects.create(
                actor=self.request.user if self.request.user.is_authenticated else None,
                action=AuditLog.Action.AVAILABILITY_CHANGE,
                target=updated.name,
                old_value="Available" if old_avail else "Sold out",
                new_value="Available" if updated.is_available else "Sold out",
            )

    @action(detail=True, methods=["post"], permission_classes=[IsManagerOrOwner])
    def toggle_availability(self, request, pk=None):
        item = self.get_object()
        old = item.is_available
        item.is_available = not old
        item.save(update_fields=["is_available", "updated_at"])
        AuditLog.objects.create(
            actor=request.user,
            action=AuditLog.Action.AVAILABILITY_CHANGE,
            target=item.name,
            old_value="Available" if old else "Sold out",
            new_value="Available" if item.is_available else "Sold out",
        )
        return Response({"id": item.id, "is_available": item.is_available})
