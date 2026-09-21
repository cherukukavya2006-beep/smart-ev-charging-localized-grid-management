"""
Django REST Framework API Views for Smart EV Energy Orchestrator
Compatible with Python 3.7+
"""

import secrets
import string
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from .models import User, Charger, ChargingSession, Site, Event, Allocation
from .serializers import UserSerializer, ChargerSerializer, ChargingSessionSerializer, AllocationSerializer, EventSerializer
from allocation_engine.least_laxity import LeastLaxityEngine, VehicleChargeRequest
from solar.solar_service import SolarService
from ai.ai_manager import AIEnergyManager


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        vehicle_number = data.get('vehicle_number', '').strip().upper()
        if not vehicle_number:
            return Response({"error": "Vehicle number is required"}, status=status.HTTP_400_BAD_REQUEST)

        # Generate secure 8-character password
        alphabet = string.ascii_uppercase + string.digits
        generated_password = ''.join(secrets.choice(alphabet) for _ in range(8))

        user = User.objects.create_user(
            vehicle_number=vehicle_number,
            password=generated_password,
            full_name=data.get('full_name', 'Driver'),
            mobile=data.get('mobile', ''),
            email=data.get('email', ''),
            vehicle_model=data.get('vehicle_model', 'EV Model'),
            battery_kwh=float(data.get('battery_kwh', 60.0)),
            default_target_soc=float(data.get('target_soc', 80.0)),
            role='DRIVER'
        )

        Event.objects.create(
            event_type='info',
            title='User Registered',
            message=f'Driver {user.full_name} registered {user.vehicle_number}.',
            vehicle_number=user.vehicle_number
        )

        return Response({
            "success": True,
            "message": "Registration successful",
            "vehicle_number": user.vehicle_number,
            "generated_password": generated_password,
            "user": UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)


class LiveEnergyView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        solar_svc = SolarService()
        solar_info = solar_svc.fetch_current_and_forecast()
        site = Site.objects.first() or Site.objects.create()

        sessions = ChargingSession.objects.filter(status__in=['Smart Charging', 'Throttled', 'Critical', 'Waiting'])
        total_ev_power = sum(s.allocated_kw for s in sessions)
        effective_limit = site.emergency_cap_kw if site.emergency_cap_kw else site.hard_operating_cap_kw
        building_load = 48.2
        solar_kw = solar_info.get("solarPowerKw", 15.0)
        available_budget = max(0.0, effective_limit - building_load + solar_kw)

        return Response({
            "transformer_limit_kw": site.hard_operating_cap_kw,
            "emergency_cap_kw": site.emergency_cap_kw,
            "effective_limit_kw": effective_limit,
            "building_load_kw": building_load,
            "solar_power_kw": solar_kw,
            "total_ev_demand_kw": total_ev_power,
            "available_budget_kw": available_budget,
            "headroom_kw": max(0.0, effective_limit - (building_load + total_ev_power - solar_kw)),
            "active_vehicles_count": sessions.count(),
            "solar": solar_info,
        })


class AllocationRunView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        site = Site.objects.first() or Site.objects.create()
        building_load = float(request.data.get('building_load_kw', 48.0))
        solar_kw = float(request.data.get('solar_kw', 15.0))
        budget = LeastLaxityEngine.calculate_budget(
            site.hard_operating_cap_kw,
            building_load,
            solar_kw,
            site.emergency_cap_kw
        )

        sessions = ChargingSession.objects.filter(status__in=['Smart Charging', 'Throttled', 'Critical', 'Waiting'])
        reqs = []
        for s in sessions:
            reqs.append(
                VehicleChargeRequest(
                    vehicle_id=s.vehicle_number,
                    current_soc=s.current_soc,
                    target_soc=s.target_soc,
                    battery_kwh=s.user.battery_kwh,
                    hours_to_departure=2.0,
                    max_rate_kw=s.charger.max_kw,
                    prev_allocated_kw=s.allocated_kw,
                )
            )

        allocs = LeastLaxityEngine.allocate_smart(reqs, budget)
        return Response([a.to_dict() for a in allocs])
