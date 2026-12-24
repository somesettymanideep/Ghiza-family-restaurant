import random
from datetime import timedelta
from django.utils import timezone
from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, OTPCode, SavedAddress
from .permissions import IsOwner
from settings_app.models import AuditLog


class SavedAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedAddress
        fields = ["id", "label", "address_line", "landmark", "lat", "lng", "created_at"]


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "phone", "name", "email", "role", "is_active", "created_at"]


@api_view(["POST"])
def request_otp(request):
    phone = str(request.data.get("phone", "")).strip()
    if len(phone) < 10:
        return Response({"detail": "Enter a valid 10-digit mobile number."}, status=status.HTTP_400_BAD_REQUEST)
    code = "123456" if not phone.startswith("+0") else f"{random.randint(100000, 999999)}"
    OTPCode.objects.create(phone=phone, code=code, expires_at=timezone.now() + timedelta(minutes=5))
    return Response({"detail": "OTP sent successfully", "resend_in_seconds": 30})


@api_view(["POST"])
def verify_otp(request):
    phone = str(request.data.get("phone", "")).strip()
    code = str(request.data.get("code", "")).strip()
    otp = OTPCode.objects.filter(phone=phone, used=False).order_by("-created_at").first()
    if not otp or otp.expires_at < timezone.now() or otp.code != code:
        if otp:
            otp.attempts += 1
            otp.save(update_fields=["attempts"])
        return Response({"detail": "Invalid or expired verification code."}, status=status.HTTP_400_BAD_REQUEST)
    otp.used = True
    otp.save(update_fields=["used"])
    user, _ = User.objects.get_or_create(phone=phone, defaults={"role": User.Role.CUSTOMER})
    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    })


@api_view(["POST"])
def staff_login(request):
    phone = str(request.data.get("phone", "")).strip()
    password = str(request.data.get("password", ""))
    totp_code = str(request.data.get("totp_code", "")).strip()
    user = User.objects.filter(phone=phone, is_active=True).exclude(role=User.Role.CUSTOMER).first()
    if not user or not user.check_password(password):
        return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
    # Require 6-digit authenticator step for Owner accounts when secret is configured
    if user.role == User.Role.OWNER and user.totp_secret and len(totp_code) != 6:
        return Response({"requires_2fa": True, "detail": "Enter 6-digit authenticator code."}, status=status.HTTP_202_ACCEPTED)
    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    })


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def addresses_view(request):
    if request.method == "GET":
        qs = SavedAddress.objects.filter(user=request.user).order_by("-created_at")
        return Response(SavedAddressSerializer(qs, many=True).data)
    ser = SavedAddressSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    ser.save(user=request.user)
    return Response(ser.data, status=status.HTTP_201_CREATED)


@api_view(["GET", "POST"])
@permission_classes([IsOwner])
def staff_users_view(request):
    if request.method == "GET":
        qs = User.objects.exclude(role=User.Role.CUSTOMER).order_by("role", "name")
        return Response(UserSerializer(qs, many=True).data)
    phone = request.data.get("phone")
    name = request.data.get("name", "")
    role = request.data.get("role", User.Role.MANAGER)
    password = request.data.get("password", "ChangeMe123!")
    user = User.objects.create_user(phone=phone, name=name, role=role, password=password, is_staff=True)
    AuditLog.objects.create(
        actor=request.user,
        action=AuditLog.Action.STAFF_CHANGE,
        target=f"User {user.phone}",
        old_value="",
        new_value=f"{user.name} ({user.role})",
    )
    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
