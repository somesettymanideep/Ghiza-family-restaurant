from django.urls import path
from . import views

urlpatterns = [
    path("otp/request/", views.request_otp),
    path("otp/verify/", views.verify_otp),
    path("staff/login/", views.staff_login),
    path("addresses/", views.addresses_view),
    path("staff/users/", views.staff_users_view),
]
