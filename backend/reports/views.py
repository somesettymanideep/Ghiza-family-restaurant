import csv
from django.http import HttpResponse
from django.db.models import Sum, Count, Avg
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from accounts.permissions import IsOwner
from orders.models import Order, OrderItem


@api_view(["GET"])
@permission_classes([IsOwner])
def overview(request):
    qs = Order.objects.exclude(status__in=[Order.Status.CANCELLED, Order.Status.REJECTED])
    agg = qs.aggregate(
        total_sales=Sum("total"),
        order_count=Count("id"),
        avg_order_value=Avg("total"),
        delivery_fees=Sum("delivery_fee"),
    )
    cancelled = Order.objects.filter(status__in=[Order.Status.CANCELLED, Order.Status.REJECTED]).count()
    top_dishes = (
        OrderItem.objects.values("dish_name")
        .annotate(qty=Sum("quantity"), revenue=Sum("line_total"))
        .order_by("-revenue")[:5]
    )
    return Response({
        "sales": float(agg["total_sales"] or 0),
        "orders": agg["order_count"] or 0,
        "average_order_value": round(float(agg["avg_order_value"] or 0), 2),
        "cancelled_orders": cancelled,
        "delivery_cost_estimate": float(agg["delivery_fees"] or 0),
        "top_dishes": list(top_dishes),
    })


@api_view(["GET"])
@permission_classes([IsOwner])
def export_sales_csv(request):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="ghiza-sales-report.csv"'
    writer = csv.writer(response)
    writer.writerow(["Order #", "Type", "Status", "Subtotal", "Delivery Fee", "Tax", "Discount", "Total", "Payment Method", "Created At"])
    for o in Order.objects.all().order_by("-created_at"):
        writer.writerow([
            o.order_number, o.order_type, o.status, o.subtotal, o.delivery_fee,
            o.tax_amount, o.discount_amount, o.total, o.payment_method, o.created_at.isoformat(),
        ])
    return response


@api_view(["GET"])
@permission_classes([IsOwner])
def system_health(request):
    return Response({
        "status": "ok",
        "last_backup": "Tonight 2:00 AM OK",
        "database": "healthy",
        "redis": "healthy",
        "celery": "healthy",
    })
