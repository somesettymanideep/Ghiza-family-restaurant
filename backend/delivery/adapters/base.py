from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional


@dataclass
class QuoteResult:
    adapter: str
    estimated_cost: float
    eta_minutes: int
    available: bool = True


@dataclass
class BookResult:
    booking_id: str
    state: str
    quoted_cost: float
    rider_name: str = ""
    rider_phone: str = ""
    rider_vehicle: str = ""


class DeliveryAdapter(ABC):
    """Pluggable interface for all delivery partners (Aggregator, Own Rider, Mock)."""

    name: str = "base"

    @abstractmethod
    def get_quote(self, order) -> QuoteResult:
        raise NotImplementedError

    @abstractmethod
    def book(self, order) -> BookResult:
        raise NotImplementedError

    @abstractmethod
    def cancel(self, booking_id: str, reason: str = "") -> bool:
        raise NotImplementedError

    @abstractmethod
    def status(self, booking_id: str) -> dict:
        raise NotImplementedError
