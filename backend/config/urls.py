from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("accounts.urls")),
    path("api/v1/menu/", include("menu.urls")),
    path("api/v1/orders/", include("orders.urls")),
    path("api/v1/delivery/", include("delivery.urls")),
    path("api/v1/settings/", include("settings_app.urls")),
    path("api/v1/reports/", include("reports.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
