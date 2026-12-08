from django.db import migrations
from django.utils.timezone import localdate


def seed(apps, schema_editor):
    house = apps.get_model("farm", "House").objects.create(name="Poulailler 1")
    flock = apps.get_model("farm", "Flock").objects.create(
        name="Lot Pondeuses 01", house=house, initial=100, age_on_arrival=0,
        arrival=localdate(), demo=True,
    )
    apps.get_model("farm", "Day").objects.create(
        flock=flock, date=localdate(), eggs=85, broken=5, losses=0, feed=12,
    )
    apps.get_model("farm", "Sale").objects.create(
        flock=flock, date=localdate(), eggs=60, amount=6000,
    )


class Migration(migrations.Migration):
    dependencies = [("farm", "0001_initial")]
    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
