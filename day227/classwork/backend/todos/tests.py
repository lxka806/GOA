from io import BytesIO
import tempfile
from unittest.mock import patch

from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APIClient, APITestCase
from django.contrib.auth import get_user_model
from .models import PasswordResetCode, Task, UserProfile


User = get_user_model()


class TaskApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="owner", password="Example-pass-123!")
        self.other_user = User.objects.create_user(
            username="someone-else",
            password="Example-pass-456!",
        )
        self.client.force_authenticate(user=self.user)

    def test_create_task(self):
        response = self.client.post(
            "/api/tasks/",
            {"title": "Plan the week"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], "Plan the week")
        self.assertFalse(response.data["completed"])
        self.assertEqual(response.data["task_owner"], self.user.id)
        self.assertEqual(Task.objects.count(), 1)
        self.assertEqual(Task.objects.get().task_owner, self.user)

    def test_create_task_ignores_submitted_owner(self):
        response = self.client.post(
            "/api/tasks/",
            {"title": "My task", "task_owner": self.other_user.id},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["task_owner"], self.user.id)

    def test_list_tasks_only_includes_current_user_tasks(self):
        own_task = Task.objects.create(title="My task", task_owner=self.user)
        Task.objects.create(title="Other task", task_owner=self.other_user)

        response = self.client.get("/api/tasks/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([task["id"] for task in response.data], [own_task.id])

    def test_cannot_modify_another_users_task(self):
        task = Task.objects.create(title="Private task", task_owner=self.other_user)

        response = self.client.patch(
            f"/api/tasks/{task.id}/",
            {"title": "Changed"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_edit_task(self):
        task = Task.objects.create(title="Old title", task_owner=self.user)

        response = self.client.patch(
            f"/api/tasks/{task.id}/",
            {"title": "Updated title"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], "Updated title")
        task.refresh_from_db()
        self.assertEqual(task.title, "Updated title")

    def test_edit_missing_task_returns_not_found(self):
        response = self.client.patch(
            "/api/tasks/999/",
            {"title": "Updated title"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_delete_task(self):
        task = Task.objects.create(title="Remove this task", task_owner=self.user)

        response = self.client.delete(f"/api/tasks/{task.id}/")

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Task.objects.filter(id=task.id).exists())

    def test_delete_missing_task_returns_not_found(self):
        response = self.client.delete("/api/tasks/999/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_tasks_require_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/tasks/")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class AuthenticationApiTests(APITestCase):
    def test_registration_requires_csrf_token(self):
        client = APIClient(enforce_csrf_checks=True)
        registration_data = {
            "username": "protected-user",
            "password": "Example-pass-123!",
        }

        rejected = client.post(
            "/api/auth/register/",
            registration_data,
            format="json",
        )
        self.assertEqual(rejected.status_code, status.HTTP_403_FORBIDDEN)

        client.get("/api/auth/csrf/")
        csrf_token = client.cookies["csrftoken"].value
        accepted = client.post(
            "/api/auth/register/",
            registration_data,
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(accepted.status_code, status.HTTP_201_CREATED)

    def test_register_creates_user_and_starts_session(self):
        response = self.client.post(
            "/api/auth/register/",
            {"username": "new-user", "password": "Example-pass-123!"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.json()["username"], "new-user")
        self.assertTrue(User.objects.filter(username="new-user").exists())

        current_user = self.client.get("/api/auth/user/")
        self.assertEqual(current_user.json()["username"], "new-user")

    def test_login_and_logout(self):
        User.objects.create_user(username="existing-user", password="Example-pass-123!")

        login_response = self.client.post(
            "/api/auth/login/",
            {"username": "existing-user", "password": "Example-pass-123!"},
            format="json",
        )
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            self.client.get("/api/auth/user/").json()["username"],
            "existing-user",
        )

        logout_response = self.client.post("/api/auth/logout/", {}, format="json")
        self.assertEqual(logout_response.status_code, status.HTTP_200_OK)
        self.assertIsNone(self.client.get("/api/auth/user/").json()["username"])

    def test_login_rejects_invalid_credentials(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "missing", "password": "wrong"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_change_password_updates_password_and_keeps_session(self):
        user = User.objects.create_user(
            username="password-user",
            password="Example-pass-123!",
        )
        self.client.login(username="password-user", password="Example-pass-123!")

        response = self.client.post(
            "/api/auth/change_password/",
            {
                "old_password": "Example-pass-123!",
                "new_password": "Another-pass-456!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Another-pass-456!"))
        self.assertEqual(
            self.client.get("/api/auth/user/").json()["username"],
            "password-user",
        )

    def test_change_password_rejects_incorrect_old_password(self):
        user = User.objects.create_user(
            username="password-user",
            password="Example-pass-123!",
        )
        self.client.force_authenticate(user=user)

        response = self.client.post(
            "/api/auth/change_password/",
            {
                "old_password": "wrong",
                "new_password": "Another-pass-456!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("old_password", response.data)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Example-pass-123!"))

    def test_change_password_rejects_password_that_fails_validation(self):
        user = User.objects.create_user(
            username="password-user",
            password="Example-pass-123!",
        )
        self.client.force_authenticate(user=user)

        response = self.client.post(
            "/api/auth/change_password/",
            {
                "old_password": "Example-pass-123!",
                "new_password": "password",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("new_password", response.data)
        user.refresh_from_db()
        self.assertTrue(user.check_password("Example-pass-123!"))

    def test_change_password_requires_authentication(self):
        response = self.client.post(
            "/api/auth/change_password/",
            {
                "old_password": "Example-pass-123!",
                "new_password": "Another-pass-456!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class PasswordResetApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="reset-user",
            email="reset@example.com",
            password="Example-pass-123!",
        )

    @patch("todos.views.send_mail")
    def test_password_reset_flow(self, send_mail):
        send_response = self.client.post(
            "/api/password-reset/",
            {"email": self.user.email},
            format="json",
        )
        self.assertEqual(send_response.status_code, status.HTTP_200_OK)
        send_mail.assert_called_once()

        reset_code = PasswordResetCode.objects.get(user=self.user)
        verify_response = self.client.post(
            "/api/password-reset/verify/",
            {"email": self.user.email, "code": reset_code.code},
            format="json",
        )
        self.assertEqual(verify_response.status_code, status.HTTP_200_OK)

        change_response = self.client.post(
            "/api/password-reset/change/",
            {
                "email": self.user.email,
                "code": reset_code.code,
                "new_password": "Another-pass-456!",
            },
            format="json",
        )
        self.assertEqual(change_response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("Another-pass-456!"))


class ProfileApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="profile-owner",
            password="Example-pass-123!",
        )
        self.client.force_authenticate(user=self.user)

    def create_image_upload(self):
        image_data = BytesIO()
        Image.new("RGB", (1, 1), color="green").save(image_data, format="PNG")
        return SimpleUploadedFile(
            "profile.png",
            image_data.getvalue(),
            content_type="image/png",
        )

    def test_profile_photo_upload_is_saved_and_returned(self):
        with tempfile.TemporaryDirectory() as media_root:
            with self.settings(MEDIA_ROOT=media_root):
                response = self.client.patch(
                    "/api/auth/update_profile/",
                    {"photo": self.create_image_upload()},
                    format="multipart",
                )

                self.assertEqual(response.status_code, status.HTTP_200_OK)
                profile = UserProfile.objects.get(user=self.user)
                self.assertTrue(profile.photo.storage.exists(profile.photo.name))
                self.assertTrue(response.data["photo"].endswith(profile.photo.url))

                user_response = self.client.get("/api/auth/user/")
                self.assertEqual(user_response.data["photo"], response.data["photo"])

    def test_profile_photo_upload_rejects_non_image_files(self):
        response = self.client.patch(
            "/api/auth/update_profile/",
            {
                "photo": SimpleUploadedFile(
                    "not-an-image.txt",
                    b"not an image",
                    content_type="text/plain",
                )
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("photo", response.data)
        self.assertFalse(UserProfile.objects.filter(user=self.user).exists())