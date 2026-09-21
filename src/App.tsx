import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { DemoToolbar } from "./components/DemoToolbar";
import { AICallModal } from "./components/AICallModal";
import { LandingPage } from "./pages/LandingPage";
import { DriverDashboard } from "./pages/DriverDashboard";
import { OperatorDashboard } from "./pages/OperatorDashboard";
import { ChargerBaysPage } from "./pages/ChargerBaysPage";
import { SolarMonitoringPage } from "./pages/SolarMonitoringPage";
import { AiEnergyManagerPage } from "./pages/AiEnergyManagerPage";
import { TestSuitePage } from "./pages/TestSuitePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { BayDetailPage } from "./pages/BayDetailPage";
import { ProfilePage } from "./pages/ProfilePage";
import {
  SitePowerState,
  ChargerBay,
  ChargingSession,
  EventLog,
  AllocationRecord,
  SolarForecastPoint,
  PowerHistoryPoint,
  User,
} from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("landing");
  const [selectedBayId, setSelectedBayId] = useState<string>("BAY-01");
  const [aiCallModalOpen, setAiCallModalOpen] = useState(false);

  // User state
  const [currentUser, setCurrentUser] = useState<User | null>({
    id: "usr-01",
    fullName: "Anand Verma",
    mobile: "+91 98490 12345",
    email: "anand.verma@example.com",
    vehicleNumber: "TS09AB1234",
    vehicleModel: "Tata Nexon EV Max",
    batteryKwh: 40.5,
    currentSoc: 22.0,
    targetSoc: 85.0,
    departureTime: "15:00",
    defaultTargetSoc: 85.0,
    defaultDepartureTime: "15:00",
    role: "DRIVER",
    createdAt: new Date().toISOString(),
  });

  // Site telemetry state
  const [siteState, setSiteState] = useState<SitePowerState>({
    transformerCapacityKva: 100.0,
    safeUsableCapacityKw: 80.0,
    safetyMarginPercent: 10.0,
    hardOperatingCapKw: 72.0,
    emergencyCapKw: null,
    effectiveLimitKw: 72.0,
    buildingLoadKw: 48.2,
    solarGenerationKw: 15.4,
    totalActualEvPowerKw: 22.2,
    totalSiteLoadKw: 55.0,
    availableBudgetKw: 39.2,
    headroomKw: 17.0,
    allocationMode: "SMART",
    totalEvDemandKw: 37.0,
  });

  const [chargers, setChargers] = useState<ChargerBay[]>([
    {
      id: "BAY-01",
      name: "Bay 01 - Fast AC",
      location: "North Terminal P1",
      maxKw: 7.4,
      currentKw: 7.4,
      measuredKw: 7.3,
      status: "Charging",
      currentVehicleNumber: "TS09AB1234",
      lastHeartbeat: Date.now(),
      isStale: false,
      ocppConnected: true,
      voltage: 230,
      currentAmps: 32,
    },
    {
      id: "BAY-02",
      name: "Bay 02 - Fast AC",
      location: "North Terminal P2",
      maxKw: 7.4,
      currentKw: 7.4,
      measuredKw: 7.4,
      status: "Charging",
      currentVehicleNumber: "TS07EF5678",
      lastHeartbeat: Date.now(),
      isStale: false,
      ocppConnected: true,
      voltage: 230,
      currentAmps: 32,
    },
    {
      id: "BAY-03",
      name: "Bay 03 - Fast AC",
      location: "North Terminal P3",
      maxKw: 7.4,
      currentKw: 7.4,
      measuredKw: 7.5,
      status: "Charging",
      currentVehicleNumber: "TS08CD9012",
      lastHeartbeat: Date.now(),
      isStale: false,
      ocppConnected: true,
      voltage: 230,
      currentAmps: 32,
    },
    {
      id: "BAY-04",
      name: "Bay 04 - Fast AC",
      location: "South Terminal P1",
      maxKw: 7.4,
      currentKw: 0.0,
      measuredKw: 0.0,
      status: "Charging",
      currentVehicleNumber: "TS10GH3456",
      lastHeartbeat: Date.now(),
      isStale: false,
      ocppConnected: true,
      voltage: 230,
      currentAmps: 0,
    },
    {
      id: "BAY-05",
      name: "Bay 05 - Rapid AC",
      location: "South Terminal P2",
      maxKw: 22.0,
      currentKw: 0.0,
      measuredKw: 0.0,
      status: "Available",
      currentVehicleNumber: null,
      lastHeartbeat: Date.now(),
      isStale: false,
      ocppConnected: true,
      voltage: 230,
      currentAmps: 0,
    },
    {
      id: "BAY-06",
      name: "Bay 06 - Rapid AC",
      location: "South Terminal P3",
      maxKw: 22.0,
      currentKw: 0.0,
      measuredKw: 0.0,
      status: "Available",
      currentVehicleNumber: null,
      lastHeartbeat: Date.now(),
      isStale: false,
      ocppConnected: true,
      voltage: 230,
      currentAmps: 0,
    },
  ]);

  const [sessions, setSessions] = useState<ChargingSession[]>([
    {
      id: "SESS-01",
      bayId: "BAY-01",
      vehicleNumber: "TS09AB1234",
      driverName: "Anand Verma",
      vehicleModel: "Tata Nexon EV Max",
      batteryKwh: 40.5,
      currentSoc: 22.0,
      targetSoc: 85.0,
      departureTime: "15:00",
      maxRateKw: 7.4,
      energyNeededKwh: 25.5,
      timeNeededHours: 3.8,
      hoursToDeparture: 2.2,
      laxityHours: -1.6,
      allocatedKw: 7.4,
      prevAllocatedKw: 7.4,
      starvationCredits: 0,
      status: "Critical",
      throttleReason: "Critical urgency: departure time is tight. Prioritized for maximum charging power.",
      startTime: new Date().toISOString(),
    },
    {
      id: "SESS-02",
      bayId: "BAY-02",
      vehicleNumber: "TS07EF5678",
      driverName: "Priya Sharma",
      vehicleModel: "MG ZS EV",
      batteryKwh: 50.3,
      currentSoc: 55.0,
      targetSoc: 90.0,
      departureTime: "18:30",
      maxRateKw: 7.4,
      energyNeededKwh: 17.6,
      timeNeededHours: 2.6,
      hoursToDeparture: 5.5,
      laxityHours: 2.9,
      allocatedKw: 7.4,
      prevAllocatedKw: 7.4,
      starvationCredits: 0,
      status: "Smart Charging",
      throttleReason: "Fast smart charging at optimal station capacity.",
      startTime: new Date().toISOString(),
    },
    {
      id: "SESS-03",
      bayId: "BAY-03",
      vehicleNumber: "TS08CD9012",
      driverName: "Rajesh Kothari",
      vehicleModel: "Hyundai Ioniq 5",
      batteryKwh: 72.6,
      currentSoc: 18.0,
      targetSoc: 80.0,
      departureTime: "14:15",
      maxRateKw: 7.4,
      energyNeededKwh: 45.0,
      timeNeededHours: 6.7,
      hoursToDeparture: 1.5,
      laxityHours: -5.2,
      allocatedKw: 7.4,
      prevAllocatedKw: 7.4,
      starvationCredits: 0,
      status: "Critical",
      throttleReason: "Critical urgency: departure time is tight. Prioritized for maximum charging power.",
      startTime: new Date().toISOString(),
    },
    {
      id: "SESS-04",
      bayId: "BAY-04",
      vehicleNumber: "TS10GH3456",
      driverName: "Kiran Patel",
      vehicleModel: "BYD Atto 3",
      batteryKwh: 60.5,
      currentSoc: 68.0,
      targetSoc: 85.0,
      departureTime: "20:00",
      maxRateKw: 7.4,
      energyNeededKwh: 10.3,
      timeNeededHours: 1.5,
      hoursToDeparture: 7.2,
      laxityHours: 5.7,
      allocatedKw: 0.0,
      prevAllocatedKw: 0.0,
      starvationCredits: 1,
      status: "Waiting",
      throttleReason: "Charging queued. Headroom is temporarily constrained by building load (48.2 kW). System will resume automatically.",
      startTime: new Date().toISOString(),
    },
  ]);

  const [events, setEvents] = useState<EventLog[]>([
    {
      id: "EVT-1",
      timestamp: new Date().toISOString(),
      timeStr: "12:00:15",
      type: "info",
      title: "Smart LLF Cycle Executed",
      message: "Allocated 22.2 kW EV power across 4 connected vehicles within 72 kW limit.",
    },
    {
      id: "EVT-2",
      timestamp: new Date().toISOString(),
      timeStr: "11:58:30",
      type: "solar_change",
      title: "Solar Generation Increased",
      message: "Rooftop solar PV reached 15.4 kW. Available EV budget expanded to 39.2 kW.",
    },
  ]);

  const [solarForecast, setSolarForecast] = useState<SolarForecastPoint[]>([]);

  // Rolling power history for SVG chart
  const [powerHistory, setPowerHistory] = useState<PowerHistoryPoint[]>(() => {
    const pts: PowerHistoryPoint[] = [];
    const now = new Date();
    for (let i = 8; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60000);
      pts.push({
        time: d.toTimeString().split(" ")[0].substring(0, 5),
        buildingLoad: 46 + Math.sin(i) * 3,
        evLoad: 20 + Math.cos(i) * 3,
        solarGeneration: 14 + Math.sin(i * 0.5) * 2,
        transformerLimit: 72,
        totalLoad: 52 + Math.sin(i) * 2,
      });
    }
    return pts;
  });

  // Connect to SSE stream for live real-time synchronization
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let pollInterval: any = null;

    try {
      eventSource = new EventSource("/api/stream");
      eventSource.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.siteState) setSiteState(data.siteState);
          if (data.chargers) setChargers(data.chargers);
          if (data.sessions) setSessions(data.sessions);
          if (data.events) setEvents(data.events);
          if (data.solarForecast) setSolarForecast(data.solarForecast);

          // Append to chart history
          setPowerHistory((prev) => {
            const lastTime = new Date().toTimeString().split(" ")[0].substring(0, 5);
            const newPt: PowerHistoryPoint = {
              time: lastTime,
              buildingLoad: data.siteState.buildingLoadKw,
              evLoad: data.siteState.totalActualEvPowerKw,
              solarGeneration: data.siteState.solarGenerationKw,
              transformerLimit: data.siteState.hardOperatingCapKw || 72,
              totalLoad: data.siteState.totalSiteLoadKw,
            };
            const updated = [...prev.slice(-14), newPt];
            return updated;
          });
        } catch (err) {
          console.error("Failed to parse SSE payload", err);
        }
      };
      eventSource.onerror = () => {
        // Fallback to polling
        if (eventSource) eventSource.close();
      };
    } catch {
      // Setup fallback polling
    }

    // Secondary polling backup
    pollInterval = setInterval(async () => {
      try {
        const res = await fetch("/api/state");
        if (res.ok) {
          const data = await res.json();
          if (data.siteState) setSiteState(data.siteState);
          if (data.chargers) setChargers(data.chargers);
          if (data.sessions) setSessions(data.sessions);
          if (data.events) setEvents(data.events);
          if (data.solarForecast) setSolarForecast(data.solarForecast);
        }
      } catch {
        // Keep smooth simulation
      }
    }, 4000);

    return () => {
      if (eventSource) eventSource.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, []);

  // Operator Actions
  const handleUpdateBuildingLoad = async (val: number) => {
    try {
      await fetch("/api/operator/building-load", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loadKw: val }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateSolar = async (val: number | null) => {
    try {
      await fetch("/api/operator/solar-generation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ solarKw: val }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateEmergencyCap = async (val: number | null) => {
    try {
      await fetch("/api/operator/emergency-cap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emergencyCapKw: val }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleMode = async (mode: "SMART" | "NAIVE") => {
    try {
      await fetch("/api/operator/mode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetDemo = async () => {
    try {
      await fetch("/api/operator/reset-demo", { method: "POST" });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSimulateStale = async (bayId: string) => {
    try {
      await fetch("/api/operator/simulate-stale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bayId }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Driver Actions
  const handleUpdateSoc = async (targetSoc: number, departureTime: string) => {
    if (!currentUser) return;
    try {
      await fetch("/api/charging/update-soc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleNumber: currentUser.vehicleNumber,
          targetSoc,
          departureTime,
        }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartCharging = async (
    bayId: string,
    vehicleNumber: string,
    currentSoc: number,
    targetSoc: number,
    departureTime: string
  ) => {
    try {
      await fetch("/api/charging/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bayId, vehicleNumber, currentSoc, targetSoc, departureTime }),
      });
      setActiveTab("dashboard");
    } catch (e) {
      console.error(e);
    }
  };

  const handleStopCharging = async (bayId: string, vehicleNumber: string) => {
    try {
      await fetch("/api/charging/stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bayId, vehicleNumber }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProfile = async (updated: Partial<User>) => {
    if (!currentUser) return;
    try {
      await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleNumber: currentUser.vehicleNumber, ...updated }),
      });
      setCurrentUser((prev) => (prev ? { ...prev, ...updated } : null));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectBay = (bayId: string) => {
    setSelectedBayId(bayId);
    setActiveTab("bay");
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-stone-800 selection:bg-emerald-200 selection:text-emerald-900 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        siteState={siteState}
        activeTab={activeTab}
        onNavigate={(tab) => setActiveTab(tab)}
        onLogout={() => {
          setCurrentUser(null);
          setActiveTab("login");
        }}
        onOpenAiCall={() => setAiCallModalOpen(true)}
      />

      {/* Main Page Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === "landing" && (
          <LandingPage
            siteState={siteState}
            chargers={chargers}
            sessions={sessions}
            onNavigate={(t) => setActiveTab(t)}
            onSelectBay={handleSelectBay}
          />
        )}

        {activeTab === "dashboard" && (
          <DriverDashboard
            currentUser={currentUser}
            siteState={siteState}
            sessions={sessions}
            chargers={chargers}
            onUpdateSoc={handleUpdateSoc}
            onOpenAiCall={() => setAiCallModalOpen(true)}
            onNavigate={(t) => setActiveTab(t)}
          />
        )}

        {activeTab === "operator" && (
          <OperatorDashboard
            siteState={siteState}
            chargers={chargers}
            sessions={sessions}
            events={events}
            powerHistory={powerHistory}
            onUpdateBuildingLoad={handleUpdateBuildingLoad}
            onUpdateSolar={handleUpdateSolar}
            onUpdateEmergencyCap={handleUpdateEmergencyCap}
            onToggleMode={handleToggleMode}
            onResetDemo={handleResetDemo}
            onSimulateStale={handleSimulateStale}
            onStopSession={handleStopCharging}
          />
        )}

        {activeTab === "chargers" && (
          <ChargerBaysPage
            chargers={chargers}
            sessions={sessions}
            onSelectBay={handleSelectBay}
            onSimulateStale={handleSimulateStale}
          />
        )}

        {activeTab === "bay" && (
          <BayDetailPage
            bayId={selectedBayId}
            charger={chargers.find((c) => c.id === selectedBayId)}
            session={sessions.find((s) => s.bayId === selectedBayId)}
            onBack={() => setActiveTab("chargers")}
            onStartCharging={handleStartCharging}
            onStopCharging={handleStopCharging}
          />
        )}

        {activeTab === "solar" && (
          <SolarMonitoringPage siteState={siteState} solarForecast={solarForecast} />
        )}

        {activeTab === "ai" && (
          <AiEnergyManagerPage
            siteState={siteState}
            sessions={sessions}
            onOpenAiCall={() => setAiCallModalOpen(true)}
            currentUserVehicle={currentUser?.vehicleNumber}
          />
        )}

        {activeTab === "tests" && <TestSuitePage />}

        {activeTab === "login" && (
          <LoginPage
            onLoginSuccess={(u) => {
              setCurrentUser(u);
              setActiveTab("dashboard");
            }}
            onNavigateRegister={() => setActiveTab("register")}
          />
        )}

        {activeTab === "register" && (
          <RegisterPage
            onRegisterSuccess={(u) => {
              setCurrentUser(u);
              setActiveTab("dashboard");
            }}
            onNavigateLogin={() => setActiveTab("login")}
          />
        )}

        {activeTab === "profile" && (
          <ProfilePage currentUser={currentUser} onUpdateProfile={handleUpdateProfile} />
        )}
      </main>

      {/* Floating Demo Toolbar for Hackathon Evaluation */}
      <DemoToolbar
        siteState={siteState}
        onUpdateBuildingLoad={handleUpdateBuildingLoad}
        onUpdateSolar={handleUpdateSolar}
        onUpdateEmergencyCap={handleUpdateEmergencyCap}
        onToggleMode={handleToggleMode}
        onResetDemo={handleResetDemo}
        onSimulateStale={handleSimulateStale}
      />

      {/* Autonomous Voice Call Modal */}
      <AICallModal
        isOpen={aiCallModalOpen}
        onClose={() => setAiCallModalOpen(false)}
        defaultPhone={currentUser?.mobile || "+91 98490 12345"}
        vehicleNumber={currentUser?.vehicleNumber || "TS09AB1234"}
      />
    </div>
  );
}
