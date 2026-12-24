from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from accounts.permissions import IsOwner, IsManagerOrOwner
from .models import RestaurantSettings, Holiday, AuditLog


class RestaurantSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantSettings
        fields = "__all__"


class HolidaySerializer(serializers.ModelSerializer):
    class Meta:
        model = Holiday
        fields = "__all__"


class AuditLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.name", read_only=True)

    class Meta:
        model = AuditLog
        fields = ["id", "actor_name", "action", "target", "old_value", "new_value", "created_at"]


@api_view(["GET"])
@permission_classes([AllowAny])
def public_settings(request):
    s = RestaurantSettings.get_solo()
    return Response({
        "name": s.name,
        "address": s.address,
        "phone": s.phone,
        "fssai_number": s.fssai_number,
        "is_open": s.is_open,
        "ordering_paused": s.ordering_paused,
        "delivery_radius_km": s.delivery_radius_km,
        "min_order_amount": s.min_order_amount,
        "base_delivery_fee": s.base_delivery_fee,
        "gst_percent": s.gst_percent,
        "takeaway_prep_minutes": s.takeaway_prep_minutes,
        "orders_per_slot": s.orders_per_slot,
        "min_schedule_notice_minutes": s.min_schedule_notice_minutes,
    })


@api_view(["GET", "PATCH"])
@permission_classes([IsOwner])
def manage_settings(request):
    s = RestaurantSettings.get_solo()
    if request.method == "GET":
        return Response(RestaurantSettingsSerializer(s).data)
    old_data = RestaurantSettingsSerializer(s).data
    ser = RestaurantSettingsSerializer(s, data=request.data, partial=True)
    ser.is_valid(raise_exception=True)
    updated = ser.save()
    new_data = RestaurantSettingsSerializer(updated).data
    for key in request.data:
        if key in old_data and str(old_data[key]) != str(new_data[key]):
            AuditLog.objects.create(
                actor=request.user,
                action=AuditLog.Action.SETTINGS_CHANGE,
                target=key,
                old_value=str(old_data[key]),
                new_value=str(new_data[key]),
            )
    return Response(new_data)


@api_view(["GET"])
@permission_classes([IsManagerOrOwner])
def audit_log_view(request):
    logs = AuditLog.objects.select_related("actor")[:200]
    return Response(AuditLogSerializer(logs, many=True).data)
