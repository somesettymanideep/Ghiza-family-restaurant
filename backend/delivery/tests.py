from django.test import TestCase
from types import SimpleNamespace
from delivery.adapters.mock import MockDeliveryAdapter
from delivery.views import verify_webhook_signature
from orders.models import Order, OrderItem
from orders.views import KitchenOrderSerializer, haversine_km
import hmac, hashlib


class DeliveryAndOrderTests(TestCase):
    def test_mock_adapter_quote_book_cancel(self):
        adapter = MockDeliveryAdapter()
        order = SimpleNamespace(distance_km=3.5, order_number="GHZ-TEST")
        quote = adapter.get_quote(order)
        self.assertGreater(quote.estimated_cost, 0)
        booking = adapter.book(order)
        self.assertEqual(booking.state, "ASSIGNED")
        self.assertTrue(adapter.cancel(booking.booking_id))

    def test_webhook_signature_verification(self):
        body = b'{"booking_id":"MOCK-1","state":"DELIVERED"}'
        secret = "test-secret"
        good_sig = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
        self.assertTrue(verify_webhook_signature(body, good_sig, secret))
        self.assertFalse(verify_webhook_signature(body, "bad-sig", secret))

    def test_haversine_distance_vijayawada(self):
        dist = haversine_km(16.5062, 80.6480, 16.5200, 80.6600)
        self.assertGreater(dist, 1.0)
        self.assertLess(dist, 5.0)

    def test_kitchen_serializer_hides_prices_and_phone(self):
        order = Order.objects.create(
            order_number="GHZ-KDS1",
            customer_name="Karthik",
            customer_phone="+919848144520",
            order_type=Order.OrderType.DELIVERY,
            subtotal=520,
            total=586,
        )
        OrderItem.objects.create(
            order=order, dish_name="Chicken Mandi", quantity=1, unit_price=520, line_total=520
        )
        data = KitchenOrderSerializer(order).data
        self.assertNotIn("total", data)
        self.assertNotIn("customer_phone", data)
        self.assertNotIn("unit_price", data["items"][0])
        self.assertNotIn("line_total", data["items"][0])
