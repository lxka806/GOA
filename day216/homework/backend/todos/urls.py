from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuthViewSet, TaskViewSet

router = DefaultRouter()

router.register("auth", AuthViewSet, basename="auth")
router.register("tasks", TaskViewSet, basename="tasks")

urlpatterns = [
    path("", include(router.urls)),
]