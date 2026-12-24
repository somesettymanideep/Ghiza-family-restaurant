from django.conf import settings
from settings_app.models import RestaurantSettings
from .base import DeliveryAdapter
from .mock import MockDeliveryAdapter
from .aggregator import AggregatorDeliveryAdapter
from .own_rider import OwnRiderAdapter

ADAPTERS = {
    "mock": MockDeliveryAdapter,
    "aggregator": AggregatorDeliveryAdapter,
    "own_rider": OwnRiderAdapter,
}


def get_delivery_adapter(name: str | None = None) -> DeliveryAdapter:
    if not name:
        try:
            name = RestaurantSettings.get_solo().active_delivery_adapter
        except Exception:
            name = getattr(settings, "DELIVERY_ADAPTER", "mock")
    cls = ADAPTERS.get(name, MockDeliveryAdapter)
    return cls()
