import uuid
from .base import DeliveryAdapter, QuoteResult, BookResult


class MockDeliveryAdapter(DeliveryAdapter):
    """Deterministic mock adapter for local development and automated tests."""

    name = "mock"

    def get_quote(self, order) -> QuoteResult:
        km = float(order.distance_km or 3.0)
        return QuoteResult(adapter=self.name, estimated_cost=round(30 + km * 6, 2), eta_minutes=28)

    def book(self, order) -> BookResult:
        return BookResult(
            booking_id=f"MOCK-{uuid.uuid4().hex[:8].upper()}",
            state="ASSIGNED",
            quoted_cost=self.get_quote(order).estimated_cost,
            rider_name="Ramesh Naik",
            rider_phone="+91 94402 11890",
            rider_vehicle="AP 16 DQ 4421",
        )

    def cancel(self, booking_id: str, reason: str = "") -> bool:
        return True

    def status(self, booking_id: str) -> dict:
        return {"booking_id": booking_id, "state": "ASSIGNED", "rider_name": "Ramesh Naik"}
