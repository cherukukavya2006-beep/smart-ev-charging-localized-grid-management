"""
Django Database Models for Smart EV Energy Orchestrator
Compatible with Python 3.7 and PostgreSQL / SQLite.
Tables:
- Users
- Sites
- Chargers
- Vehicles
- ChargingSessions
- Allocations
- MeterReadings
- SolarReadings
- BuildingLoads
- Events
- AIConversations
- AICallRequests
"""

from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.utils import timezone


class CustomUserManager(BaseUserManager):
    def create_user(self, vehicle_number, password=None, **extra_fields):
        if not vehicle_number:
            raise ValueError("The Vehicle Number must be set")
        user = self.model(vehicle_number=vehicle_number, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, vehicle_number, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'ADMIN')
        return self.create_user(vehicle_number, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = (
        ('DRIVER', 'Driver'),
        ('OPERATOR', 'Operator'),
        ('ADMIN', 'Admin'),
    )
    full_name = models.CharField(max_length=150)
    mobile = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)
    vehicle_number = models.CharField(max_length=50, unique=True, db_index=True)
    vehicle_model = models.CharField(max_length=100, default="Standard EV")
    battery_kwh = models.FloatField(default=60.0)
    default_target_soc = models.FloatField(default=80.0)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='DRIVER')
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = CustomUserManager()

    USERNAME_FIELD = 'vehicle_number'
    REQUIRED_FIELDS = ['full_name', 'mobile']

    def __str__(self):
        return f"{self.full_name} ({self.vehicle_number})"


class Site(models.Model):
    name = models.CharField(max_length=100, default="Commercial EV Hub 1")
    transformer_capacity_kva = models.FloatField(default=100.0)
    safe_usable_capacity_kw = models.FloatField(default=80.0)
    safety_margin_percent = models.FloatField(default=10.0)
    hard_operating_cap_kw = models.FloatField(default=72.0)
    emergency_cap_kw = models.FloatField(null=True, blank=True)
    is_smart_mode = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Charger(models.Model):
    STATUS_CHOICES = (
        ('Available', 'Available'),
        ('Preparing', 'Preparing'),
        ('Charging', 'Charging'),
        ('SuspendedEVSE', 'SuspendedEVSE'),
        ('Finishing', 'Finishing'),
        ('Faulted', 'Faulted'),
        ('Stale', 'Stale'),
    )
    bay_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=50)
    max_kw = models.FloatField(default=7.4)
    current_kw = models.FloatField(default=0.0)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Available')
    last_heartbeat = models.DateTimeField(default=timezone.now)
    is_stale = models.BooleanField(default=False)


class ChargingSession(models.Model):
    STATUS_CHOICES = (
        ('Smart Charging', 'Smart Charging'),
        ('Throttled', 'Throttled'),
        ('Completed', 'Completed'),
        ('Waiting', 'Waiting'),
        ('Critical', 'Critical'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sessions')
    charger = models.ForeignKey(Charger, on_delete=models.CASCADE, related_name='sessions')
    vehicle_number = models.CharField(max_length=50)
    current_soc = models.FloatField()
    target_soc = models.FloatField()
    departure_time = models.TimeField()
    allocated_kw = models.FloatField(default=0.0)
    laxity_hours = models.FloatField(default=0.0)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Waiting')
    throttle_reason = models.TextField(blank=True, null=True)
    started_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)


class Allocation(models.Model):
    session = models.ForeignKey(ChargingSession, on_delete=models.CASCADE, related_name='allocations')
    vehicle_number = models.CharField(max_length=50)
    bay_id = models.CharField(max_length=20)
    previous_allocation_kw = models.FloatField()
    new_allocation_kw = models.FloatField()
    laxity_hours = models.FloatField()
    available_budget_kw = models.FloatField()
    building_load_kw = models.FloatField()
    solar_kw = models.FloatField()
    reason = models.TextField()
    timestamp = models.DateTimeField(default=timezone.now)


class MeterReading(models.Model):
    charger = models.ForeignKey(Charger, on_delete=models.CASCADE, related_name='meter_readings')
    active_power_kw = models.FloatField()
    current_amps = models.FloatField(default=0.0)
    voltage_volts = models.FloatField(default=230.0)
    timestamp = models.DateTimeField(default=timezone.now)


class SolarReading(models.Model):
    irradiance_wm2 = models.FloatField()
    solar_power_kw = models.FloatField()
    timestamp = models.DateTimeField(default=timezone.now)


class BuildingLoad(models.Model):
    load_kw = models.FloatField()
    timestamp = models.DateTimeField(default=timezone.now)


class Event(models.Model):
    timestamp = models.DateTimeField(default=timezone.now)
    event_type = models.CharField(max_length=50)
    title = models.CharField(max_length=150)
    message = models.TextField()
    bay_id = models.CharField(max_length=20, blank=True, null=True)
    vehicle_number = models.CharField(max_length=50, blank=True, null=True)


class AIConversation(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    vehicle_number = models.CharField(max_length=50, blank=True, null=True)
    question = models.TextField()
    response = models.TextField()
    timestamp = models.DateTimeField(default=timezone.now)


class AICallRequest(models.Model):
    phone_number = models.CharField(max_length=20)
    vehicle_number = models.CharField(max_length=50, blank=True, null=True)
    status = models.CharField(max_length=30, default="Scheduled")
    summary = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)
