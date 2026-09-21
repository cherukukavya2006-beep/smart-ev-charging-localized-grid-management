"""
Django REST Framework Serializers for Smart EV Energy Orchestrator
Compatible with Python 3.7+
"""

from rest_framework import serializers
from .models import (
    User,
    Site,
    Charger,
    ChargingSession,
    Allocation,
    MeterReading,
    SolarReading,
    BuildingLoad,
    Event,
    AIConversation,
    AICallRequest,
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'mobile',
            'email',
            'vehicle_number',
            'vehicle_model',
            'battery_kwh',
            'default_target_soc',
            'role',
            'date_joined',
        ]
        read_only_fields = ['id', 'date_joined']


class ChargerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Charger
        fields = '__all__'


class ChargingSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChargingSession
        fields = '__all__'


class AllocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Allocation
        fields = '__all__'


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'


class AICallRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = AICallRequest
        fields = '__all__'
