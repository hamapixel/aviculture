import json
from datetime import date
from decimal import Decimal, InvalidOperation

from django.db import IntegrityError, transaction
from django.db.models import Sum
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils.timezone import localdate
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods, require_POST

from .models import Day, Flock, House, Sale


def integer(data, key, minimum=0):
    value = str(data.get(key, ""))
    if not value.isascii() or not value.isdigit() or len(value) > 9 or int(value) < minimum:
        raise ValueError("Vérifie les quantités saisies.")
    return int(value)


def payload(request):
    data = json.loads(request.body)
    if not isinstance(data, dict):
        raise ValueError("Saisie invalide.")
    return data


def snapshot(flock, today):
    totals = flock.days.aggregate(eggs=Sum("eggs"), broken=Sum("broken"), losses=Sum("losses"))
    sold = flock.sales.aggregate(total=Sum("eggs"))["total"] or 0
    day = flock.days.filter(date=today).values("eggs", "broken", "losses", "feed").first()
    return {
        "id": flock.pk, "name": flock.name, "house": flock.house.name,
        "age": flock.age_on_arrival + (today - flock.arrival).days,
        "birds": flock.initial - (totals["losses"] or 0),
        "stock": (totals["eggs"] or 0) - (totals["broken"] or 0) - sold,
        "income": flock.sales.filter(date=today).aggregate(total=Sum("amount"))["total"] or 0,
        "recorded": day is not None,
        "day": day or dict(eggs=0, broken=0, losses=0, feed=0),
        "date": today, "vaccinated": flock.vaccinated, "demo": flock.demo,
    }


@ensure_csrf_cookie
@require_http_methods(["GET", "POST"])
def flocks(request):
    today = localdate()
    if request.method == "GET":
        return JsonResponse({"date": today, "flocks": [snapshot(f, today) for f in Flock.objects.select_related("house").order_by("pk")]})
    try:
        data = payload(request)
        names = [data.get(k) for k in ("name", "house")]
        if any(not isinstance(n, str) or not 1 <= len(n.strip()) <= 80 for n in names):
            raise ValueError("Renseigne le nom du lot et du poulailler (80 caractères maximum).")
        arrival = date.fromisoformat(str(data.get("arrival")))
        if arrival > today:
            raise ValueError("Vérifie la date d’arrivée.")
        with transaction.atomic():
            house, _ = House.objects.get_or_create(name=names[1].strip())
            flock = Flock.objects.create(house=house, name=names[0].strip(), arrival=arrival,
                                        age_on_arrival=integer(data, "age"), initial=integer(data, "initial", 1))
        return JsonResponse(snapshot(flock, today), status=201)
    except IntegrityError:
        return JsonResponse({"error": "Ce lot existe déjà dans ce poulailler."}, status=409)
    except (ValueError, UnicodeError) as exc:
        return JsonResponse({"error": str(exc)}, status=400)


@require_POST
def record(request, pk, action):
    today = localdate()
    try:
        data = payload(request)
        with transaction.atomic():
            flock = get_object_or_404(Flock.objects.select_for_update(), pk=pk)
            state = snapshot(flock, today)
            if data.get("date") != today.isoformat():
                raise ValueError("La date a changé. Actualise la page.")
            if action == "day":
                values = {key: integer(data, key) for key in ("eggs", "broken", "losses")}
                feed = Decimal(str(data.get("feed")))
                if not feed.is_finite() or not 0 <= feed < 100000000 or feed != feed.quantize(Decimal("0.1")):
                    raise ValueError("Vérifie la quantité d’aliment.")
                previous = state["day"]
                net = values["eggs"] - values["broken"]
                if net < 0 or state["stock"] + net - previous["eggs"] + previous["broken"] < 0:
                    raise ValueError("Vérifie les œufs cassés et les quantités déjà vendues.")
                if values["losses"] > state["birds"] + previous["losses"]:
                    raise ValueError("Les pertes dépassent l’effectif du lot.")
                Day.objects.update_or_create(flock=flock, date=today, defaults={**values, "feed": feed})
            elif action == "sale":
                unit, quantity, price = (integer(data, k, 1) for k in ("unit", "quantity", "price"))
                if unit not in (1, 30, 360) or quantity * unit > state["stock"]:
                    raise ValueError("Stock insuffisant ou conditionnement invalide.")
                Sale.objects.create(flock=flock, date=today, eggs=quantity * unit, amount=quantity * price)
            elif action == "vaccinate" and flock.demo:
                flock.vaccinated = True
                flock.save(update_fields=["vaccinated"])
            else:
                return JsonResponse({"error": "Action inconnue."}, status=404)
            return JsonResponse(snapshot(flock, today))
    except (ValueError, InvalidOperation) as exc:
        return JsonResponse({"error": str(exc) if isinstance(exc, ValueError) else "Quantité invalide."}, status=400)
