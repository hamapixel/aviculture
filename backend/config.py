import os

from django.db import DatabaseError, connection
from django.http import JsonResponse
from django.urls import path

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "aviculture-local-development")
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
ROOT_URLCONF = __name__
TIME_ZONE = "Africa/Bamako"
USE_TZ = True
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "aviculture",
        "USER": "aviculture",
        "PASSWORD": os.getenv("POSTGRES_PASSWORD", ""),
        "HOST": "db",
    }
}


def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except DatabaseError:
        return JsonResponse({"status": "unavailable"}, status=503)
    return JsonResponse({"status": "ok"})


urlpatterns = [path("health/", health)]
