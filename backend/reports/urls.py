from django.urls import path
from . import views

urlpatterns = [
    path("overview/", views.overview),
    path("sales/export.csv", views.export_sales_csv),
    path("health/", views.system_health),
]
