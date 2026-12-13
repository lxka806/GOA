
import random

from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect

from django.core.mail import send_mail
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from backend import settings

from .models import Task, UserProfile, PasswordResetCode
from .serializers import (
    PasswordChangeSerializer,
    ProfileUpdateSerializer,
    RegistrationSerializer,
    TaskSerializer,
    User,
)


def get_profile_photo_url(user, request):
    profile, _ = UserProfile.objects.get_or_create(user=user)
    if not profile.photo:
        return None
    return request.build_absolute_uri(profile.photo.url)


class AuthViewSet(viewsets.ViewSet):
    permission_classes = [AllowAny]

    @action(detail=False, methods=["GET"])
    @method_decorator(ensure_csrf_cookie)
    def csrf(self, request):
        return Response({"detail": "CSRF cookie set."})
    
    @action(detail=False, methods=["GET"])
    def user(self, request):
        if not request.user.is_authenticated:
            return Response(
                {"detail": "Not authenticated."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        tasks = Task.objects.filter(task_owner=request.user)
        task_serializer = TaskSerializer(tasks, many=True)

        return Response({
            "username": request.user.username,
            "photo": get_profile_photo_url(request.user, request),
            "tasks": task_serializer.data
        })

    @action(detail=False, methods=["POST"])
    @method_decorator(csrf_protect)
    def register(self, request):
        serializer = RegistrationSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        login(request, user)

        return Response(
            {
                "username": user.username,
                "photo": get_profile_photo_url(user, request),
            },
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=["POST"])
    @method_decorator(csrf_protect)
    def login(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not isinstance(username, str) or not isinstance(password, str):
            return Response(
                {"detail": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is None:
            return Response(
                {"detail": "Invalid username or password."},
                status=status.HTTP_400_BAD_REQUEST
            )

        login(request, user)

        return Response({
            "username": user.username,
            "photo": get_profile_photo_url(user, request),
        })

    @action(detail=False, methods=["POST"], permission_classes=[IsAuthenticated])
    def logout(self, request):
        logout(request)
        return Response({"detail": "Logged out."})


    
    @action(detail=False, methods=["PATCH"], permission_classes=[IsAuthenticated])
    @method_decorator(csrf_protect)
    def update_profile(self, request):
        serializer = ProfileUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        username = data.get("username")

        if username is not None and not username.strip():
            return Response(
                {"detail": "Username cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if username is not None:
            username = username.strip()
            if request.user.__class__.objects.filter(
                username__iexact=username
            ).exclude(pk=request.user.pk).exists():
                return Response(
                    {"detail": "This username is already taken."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            request.user.username = username
            request.user.save(update_fields=["username"])

        if "photo" in data:
            profile, _ = UserProfile.objects.get_or_create(user=request.user)
            profile.photo = data["photo"]
            profile.save(update_fields=["photo"])

        return Response({
            "detail": "Profile updated successfully.",
            "username": request.user.username,
            "photo": get_profile_photo_url(request.user, request),
        })

    @action(detail=False, methods=["POST"], permission_classes=[IsAuthenticated])
    @method_decorator(csrf_protect)
    def change_password(self, request):
        serializer = PasswordChangeSerializer(
            instance=request.user,
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)

        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        update_session_auth_hash(request, request.user)

        return Response({"detail": "Password changed successfully."})

    def forgot_password(self, request):
        email = request.data.get("email")

        user = User.objects.filter(email=email).first()
        if not user:
            user = User.objects.filter(username=email).first()
            if user:
                user.email = email
                user.save(update_fields=["email"])

        if not user:
            return Response(
                {"detail": "No user found with this email."},
                status=status.HTTP_404_NOT_FOUND
            )

        code = str(random.randint(100000, 999999))

        PasswordResetCode.objects.update_or_create(
            user=user,
            defaults={"code": code, "is_active": True},
        )

        send_mail(
            subject="Password Reset Code",
            message=f"Your password reset code is: {code}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
        )

        return Response({"detail": "Password reset code sent to email."})


    def verify_code(self, request):
        email = request.data.get("email")
        code = request.data.get("code")

        reset =  PasswordResetCode.objects.filter(user__email=email, code=code, is_active=True).first()

        if not reset:
            return Response(
                {"detail": "No active reset code found for this email and code."},
                status=status.HTTP_404_NOT_FOUND
            )

        reset_code = PasswordResetCode.objects.filter(user=reset.user).first()

        if not reset_code or reset_code.code != code:
            return Response(
                {"detail": "Invalid code."},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response({"detail": "Code verified successfully."})

    def reset_password(self, request):
        email = request.data.get("email")
        code = request.data.get("code")
        new_password = request.data.get("new_password")

        reset = PasswordResetCode.objects.filter(user__email=email, code=code, is_active=True).first()

        if not reset:
            return Response(
                {"detail": "No active reset code found for this email and code."},
                status=status.HTTP_404_NOT_FOUND
            )

        user = reset.user
        user.set_password(new_password)
        user.save(update_fields=["password"])

        reset.is_active = False
        reset.save(update_fields=["is_active"])

        return Response({"detail": "Password reset successfully."})



class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(task_owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(task_owner=self.request.user)

    @action(detail=False, methods=["GET"])
    def me(self, request):
        tasks = self.get_queryset()
        serializer = self.get_serializer(tasks, many=True)

        return Response(serializer.data)

