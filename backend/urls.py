"""
Django URL Routing for Smart EV Energy Orchestrator
Compatible with Python 3.7+
"""

from django.urls import path
from .views import RegisterView, LiveEnergyView, AllocationRunView

urlpatterns = [
    path('api/register', RegisterView.as_view(), name='register'),
    path('api/energy/live', LiveEnergyView.as_view(), name='energy-live'),
    path('api/allocations/run', AllocationRunView.as_view(), name='allocations-run'),
]
