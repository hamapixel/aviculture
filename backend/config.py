import os


SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "aviculture-local-development")
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
ROOT_URLCONF = "urls"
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


INSTALLED_APPS = ["farm"]
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
MIDDLEWARE = ["django.middleware.csrf.CsrfViewMiddleware"]

