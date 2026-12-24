import httpx
from django.conf import settings
from .base import DeliveryAdapter, QuoteResult, BookResult


class AggregatorDeliveryAdapter(DeliveryAdapter):
    """Adapter for hyperlocal aggregating delivery APIs (e.g. Shadowfax / Porter)."""

    name = "aggregator"

    def _headers(self):
        return {
            "Authorization": f"Token {settings.DELIVERY_AGGREGATOR_API_KEY}",
            "Content-Type": "application/json",
        }

    def get_quote(self, order) -> QuoteResult:
        url = f"{settings.DELIVERY_AGGREGATOR_BASE_URL.rstrip('/')}/api/v1/quote/"
        resp = httpx.post(
            url,
            headers=self._headers(),
            json={
                "pickup_lat": settings.RESTAURANT_LAT,
                "pickup_lng": settings.RESTAURANT_LNG,
                "drop_lat": float(order.delivery_lat or settings.RESTAURANT_LAT),
                "drop_lng": float(order.delivery_lng or settings.RESTAURANT_LNG),
            },
            timeout=10.0,
        )
        resp.raise_for_status()
        data = resp.json()
        return QuoteResult(
            adapter=self.name,
            estimated_cost=float(data.get("delivery_cost", 48)),
            eta_minutes=int(data.get("eta_minutes", 30)),
        )

    def book(self, order) -> BookResult:
        url = f"{settings.DELIVERY_AGGREGATOR_BASE_URL.rstrip('/')}/api/v1/orders/"
        resp = httpx.post(
            url,
            headers=self._headers(),
            json={
                "client_order_id": order.order_number,
                "drop_address": order.delivery_address,
                "customer_name": order.customer_name,
                "customer_phone": order.customer_phone,
                "cod_amount": float(order.total) if order.payment_method == "COD" else 0,
            },
            timeout=15.0,
        )
        resp.raise_for_status()
        data = resp.json()
        return BookResult(
            booking_id=str(data.get("id", "")),
            state="SEARCHING",
            quoted_cost=float(data.get("delivery_cost", 48)),
        )

    def cancel(self, booking_id: str, reason: str = "") -> bool:
        url = f"{settings.DELIVERY_AGGREGATOR_BASE_URL.rstrip('/')}/api/v1/orders/{booking_id}/cancel/"
        resp = httpx.post(url, headers=self._headers(), json={"reason": reason}, timeout=10.0)
        return resp.status_code < 300

    def status(self, booking_id: str) -> dict:
        url = f"{settings.DELIVERY_AGGREGATOR_BASE_URL.rstrip('/')}/api/v1/orders/{booking_id}/"
        resp = httpx.get(url, headers=self._headers(), timeout=10.0)
        resp.raise_for_status()
        return resp.json()
