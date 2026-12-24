from rest_framework.permissions import BasePermission
from .models import User


class IsOwner(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == User.Role.OWNER)


class IsManagerOrOwner(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in (User.Role.MANAGER, User.Role.OWNER)
        )


class IsKitchenOrStaff(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in (User.Role.KITCHEN, User.Role.MANAGER, User.Role.OWNER)
        )
