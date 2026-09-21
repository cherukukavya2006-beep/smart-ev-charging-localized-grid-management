/**
 * Smart EV Energy Orchestrator - TypeScript Data Models & Types
 */

export type UserRole = 'DRIVER' | 'OPERATOR' | 'ADMIN';

export interface User {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  vehicleNumber: string;
  vehicleModel: string;
  batteryKwh: number;
  currentSoc: number; // 0 - 100
  targetSoc: number; // 0 - 100
  departureTime: string; // HH:mm
  defaultTargetSoc?: number;
  defaultDepartureTime?: string;
  role: UserRole;
  generatedPassword?: string;
  createdAt: string;
}

export type ChargerStatus = 'Available' | 'Preparing' | 'Charging' | 'SuspendedEVSE' | 'Finishing' | 'Faulted' | 'Stale';

export interface ChargerBay {
  id: string; // e.g., 'BAY-01'
  name: string;
  location: string;
  maxKw: number; // e.g., 7.4 or 22
  currentKw: number;
  measuredKw: number;
  status: ChargerStatus;
  currentVehicleNumber: string | null;
  lastHeartbeat: string | number;
  isStale: boolean;
  ocppConnected: boolean;
  meterValueTimestamp?: string;
  voltage?: number;
  currentAmps?: number;
}

export interface ChargingSession {
  id: string;
  bayId: string;
  vehicleNumber: string;
  driverName: string;
  vehicleModel: string;
  batteryKwh: number;
  currentSoc: number;
  targetSoc: number;
  departureTime: string; // HH:mm
  maxRateKw: number;
  energyNeededKwh: number;
  timeNeededHours: number;
  hoursToDeparture: number;
  laxityHours: number;
  allocatedKw: number;
  prevAllocatedKw: number;
  starvationCredits: number;
  status: 'Smart Charging' | 'Throttled' | 'Completed' | 'Waiting' | 'Critical';
  throttleReason?: string;
  startTime: string;
  estimatedCompletionTime?: string;
}

export interface SitePowerState {
  transformerCapacityKva: number; // e.g. 100
  safeUsableCapacityKw: number; // e.g. 80
  safetyMarginPercent: number; // e.g. 10%
  hardOperatingCapKw: number; // e.g. 72
  emergencyCapKw: number | null; // e.g. 60
  effectiveLimitKw: number; // min(hardOperatingCap, emergencyCap)
  buildingLoadKw: number; // e.g. 48.2
  solarGenerationKw: number; // e.g. 14.5
  totalEvDemandKw: number;
  totalActualEvPowerKw: number;
  totalSiteLoadKw: number; // buildingLoad + totalActualEvPower - solarGeneration (or net grid import)
  availableBudgetKw: number; // effectiveLimitKw - buildingLoadKw + solarGenerationKw
  headroomKw: number; // effectiveLimitKw - (buildingLoadKw + totalActualEvPowerKw - solarGenerationKw)
  allocationMode: 'SMART' | 'NAIVE'; // Least Laxity First vs Equal Division
  lastUpdated?: string;
}

export interface AllocationHistoryRecord {
  id: string;
  timestamp: string;
  vehicleNumber: string;
  bayId: string;
  previousAllocationKw: number;
  newAllocationKw: number;
  laxityHours: number;
  availableBudgetKw: number;
  buildingLoadKw: number;
  solarKw: number;
  reason: string;
}

export type AllocationRecord = AllocationHistoryRecord;

export interface SystemEvent {
  id: string;
  timestamp: string;
  timeStr: string;
  type: 'throttled' | 'resumed' | 'solar_change' | 'charger_stale' | 'emergency_cap' | 'completed' | 'info';
  title: string;
  message: string;
  bayId?: string;
  vehicleNumber?: string;
}

export type EventLog = SystemEvent;

export interface SolarReading {
  irradianceWm2: number;
  solarPowerKw: number;
  temperatureC: number;
  cloudCoverPercent: number;
  timestamp: string;
  source: 'Open-Meteo API' | 'Telemetry Sensor' | 'Simulated Weather';
}

export interface HourlySolarForecast {
  time: string;
  powerKw: number;
  irradianceWm2: number;
  isPeak: boolean;
}

export type SolarForecastPoint = HourlySolarForecast;

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  contextSnapshot?: {
    buildingLoadKw: number;
    solarKw: number;
    availableBudgetKw: number;
    totalEvPowerKw: number;
    headroomKw: number;
  };
}

export interface AICallRequest {
  id: string;
  phoneNumber: string;
  vehicleNumber?: string;
  status: 'Scheduled' | 'Initiating' | 'Connected' | 'Completed';
  createdAt: string;
  summary?: string;
  transcriptSnippet?: string[];
}

export interface TestResult {
  id: string;
  name: string;
  category: 'Safety' | 'Priority' | 'Algorithm' | 'Hardware' | 'Auth' | 'AI';
  description: string;
  status: 'passed' | 'failed' | 'running' | 'pending';
  metricValue?: string;
  details: string;
  timestamp: string;
}

export interface PowerHistoryPoint {
  time: string;
  buildingLoad: number;
  evLoad: number;
  solarGeneration: number;
  transformerLimit: number;
  totalLoad: number;
}
