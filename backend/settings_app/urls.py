from django.urls import path
from . import views

urlpatterns = [
    path("public/", views.public_settings),
    path("manage/", views.manage_settings),
    path("audit-log/", views.audit_log_view),
]
