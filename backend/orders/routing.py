from django.urls import re_path
from .consumers import LiveOrdersConsumer

websocket_urlpatterns = [
    re_path(r"^ws/orders/live/$", LiveOrdersConsumer.as_asgi()),
]
