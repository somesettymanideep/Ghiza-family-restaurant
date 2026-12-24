import uuid
from .base import DeliveryAdapter, QuoteResult, BookResult


class OwnRiderAdapter(DeliveryAdapter):
    """Manual in-house rider dispatch option."""

    name = "own_rider"

    def get_quote(self, order) -> QuoteResult:
        return QuoteResult(adapter=self.name, estimated_cost=34.0, eta_minutes=23)

    def book(self, order) -> BookResult:
        return BookResult(
            booking_id=f"OWN-{uuid.uuid4().hex[:6].upper()}",
            state="ASSIGNED",
            quoted_cost=34.0,
            rider_name="In-house Rider (Assign manually)",
            rider_phone="",
            rider_vehicle="",
        )

    def cancel(self, booking_id: str, reason: str = "") -> bool:
        return True

    def status(self, booking_id: str) -> dict:
        return {"booking_id": booking_id, "state": "ASSIGNED", "adapter": self.name}
