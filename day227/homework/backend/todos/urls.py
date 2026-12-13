from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuthViewSet, TaskViewSet

router = DefaultRouter()

router.register("auth", AuthViewSet, basename="auth")
router.register("tasks", TaskViewSet, basename="tasks")

urlpatterns = [
    path(
        "password-reset/",
        AuthViewSet.as_view({"post": "forgot_password"}),
        name="password-reset",
    ),
    path(
        "password-reset/verify/",
        AuthViewSet.as_view({"post": "verify_code"}),
        name="password-reset-verify",
    ),
    path(
        "password-reset/change/",
        AuthViewSet.as_view({"post": "reset_password"}),
        name="password-reset-change",
    ),
    path("", include(router.urls)),
]