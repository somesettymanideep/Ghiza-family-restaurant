from django.urls import path
from . import views

urlpatterns = [
    path("webhook/", views.delivery_webhook),
    path("orders/<int:order_id>/retry/", views.retry_booking),
]
