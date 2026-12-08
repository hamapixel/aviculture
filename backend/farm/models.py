from django.db import models


class House(models.Model):
    name = models.CharField(max_length=80, unique=True)


class Flock(models.Model):
    house = models.ForeignKey(House, on_delete=models.PROTECT)
    name = models.CharField(max_length=80)
    arrival = models.DateField()
    age_on_arrival = models.PositiveIntegerField()
    initial = models.PositiveIntegerField()
    demo = models.BooleanField(default=False)
    vaccinated = models.BooleanField(default=False)

    class Meta:
        unique_together = [("house", "name")]


class Day(models.Model):
    flock = models.ForeignKey(Flock, related_name="days", on_delete=models.CASCADE)
    date = models.DateField()
    eggs = models.PositiveIntegerField()
    broken = models.PositiveIntegerField()
    losses = models.PositiveIntegerField()
    feed = models.DecimalField(max_digits=9, decimal_places=1)

    class Meta:
        unique_together = [("flock", "date")]


class Sale(models.Model):
    flock = models.ForeignKey(Flock, related_name="sales", on_delete=models.CASCADE)
    date = models.DateField()
    eggs = models.PositiveIntegerField()
    amount = models.BigIntegerField()
