from django.db import DatabaseError, connection
from django.http import JsonResponse
from django.urls import path

def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except DatabaseError:
        return JsonResponse({"status": "unavailable"}, status=503)
    return JsonResponse({"status": "ok"})


urlpatterns = [path("health/", health)]

from farm import views

urlpatterns += [
    path("api/flocks/", views.flocks),
    path("api/flocks/<int:pk>/<str:action>/", views.record),
]
