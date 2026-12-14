# Smart EV Energy Orchestrator
# Smart EV Charging Localized Grid Management

🚀 **Live Demo:** https://your-project.vercel.app

> **Complete Dynamic Website + AI Energy Management Platform**
> Dynamically manages limited transformer electrical capacity among multiple EV charging points using the **Least Laxity First (LLF)** algorithm, real-time building load monitoring, Open-Meteo solar generation forecasting, and an AI Energy Assistant.

---

## ⚡ Core Engineering Formulation

A commercial building charging depot operates with:
- **Transformer Capacity:** 100 kVA
- **Safe Usable Capacity:** ~80 kW
- **Safety Margin:** 10%
- **Hard Operating Cap:** **72 kW**
- **Dynamic Building Demand:** Continuously varying base load ($P_{\text{building}}$)
- **Rooftop Solar PV Array:** Continuously varying solar output ($P_{\text{solar}}$)

### 1. Dynamic Power Budget
$$\text{Available EV Budget} = \min(P_{\text{hard\_cap}}, P_{\text{emergency\_cap}}) - P_{\text{building}} + P_{\text{solar}}$$

### 2. Least Laxity First (LLF) Urgency
For each vehicle $i$:
$$\text{Energy Needed}_i = \frac{\text{Target SOC}_i - \text{Current SOC}_i}{100} \times \text{Battery Capacity (kWh)}_i$$
$$\text{Time Needed}_i = \frac{\text{Energy Needed}_i}{\text{Max Charger Rate}_i \times 0.9}$$
$$\text{Laxity}_i = \text{Hours to Departure}_i - \text{Time Needed}_i$$

* **Lower Laxity = Higher Priority**: Vehicles with tight departure deadlines get power first.
* **Negative Laxity**: Vehicle cannot reach target before departure at standard rate; flagged as **Critical** for maximum available power.

### 3. Grid & Hardware Safety Rules
1. **Minimum Charging Cutoff (1.4 kW / 6A)**: Below 1.4 kW single-phase (6A @ 230V), allocation drops to 0 kW to avoid inverter wear.
2. **Ramp Limiting**: Maximum change is bounded to $\pm 1.5\text{ kW}$ per 5-second allocation cycle to prevent grid oscillation.
3. **Starvation Protection**: Bounded credit mechanism for vehicles with 0 kW over multiple cycles, without leapfrogging physically impossible negative-laxity vehicles.
4. **Stale Charger Safety**: If a charger misses telemetry heartbeats for >60s, it is locked to its last known safe power rather than assumed 0 kW to prevent dangerous over-allocation.

---

## 🚀 Live System Architecture

```text
                    USER
                     │
              Login / Register
                     │
                     ↓
              DRIVER WEBSITE
                     │
              Vehicle Information
                     │
                     ↓
       EXPRESS / DJANGO BACKEND
                     │
        ┌────────────┼─────────────┐
        ↓            ↓             ↓
    Database     Solar API      Gemini AI
  (PostgreSQL/  (Open-Meteo    (@google/genai
     SQLite)    Irradiance)   Server-Side)
        │            │             │
        └────────────┼─────────────┘
                     ↓
            LEAST LAXITY FIRST
            ALLOCATION ENGINE
                     │
        ┌────────────┼────────────┐
        ↓            ↓            ↓
   Building Load   EV Data      Solar
                     │
                     ↓
             POWER ALLOCATION
                     │
        ┌────────────┴────────────┐
        ↓                         ↓
   OCPP 1.6J SERVER         WEBSOCKET/SSE
 (SetChargingProfile)     REAL-TIME STREAM
        ↓                         ↓
  EV CHARGERS (BAYS 1-6)    DASHBOARD VIEWS
                            (Driver, Operator,
                            Solar, Energy, AI)
```

---

## 💻 Quick Start & Running Locally

### 1. Full-Stack Web Application (Node + React + Vite)
```bash
# Install dependencies
npm install

# Start development full-stack server (Port 3000)
npm run dev
```
Open **http://localhost:3000** in your browser.

### 2. Standalone Python 3.7 Backend & Test Suite
```bash
# Set up Python 3.7 virtualenv
python3.7 -m venv venv
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Run automated test suite (all 10 safety & algorithm tests)
python -m unittest tests/test_allocation.py

# Run standalone Prototype OCPP Charge Point Simulator
python ocpp/client.py BAY-01
```

---

## 🏆 Hackathon Demonstration Flow

1. **Open Landing Page**: View dynamic architecture and system formulation.
2. **Driver Registration**: Register a new vehicle (e.g., `TS09AB1234`). Note the auto-generated secure password.
3. **Login & Bay Access**: Log in and select a charging bay via QR or bay direct link (`/bay/BAY-01`).
4. **Operator Control Room (`/operator`)**:
   - Check large 61 kW / 72 kW site capacity bar and 4 live power gauges.
   - Adjust **Building Load Slider** (e.g. increase to 62 kW) → Notice EV charging throttles immediately.
   - Adjust **Solar Irradiance** (e.g. increase to 25 kW) → Notice EV available budget expands.
   - Toggle **Smart Mode vs Naive Mode** → Contrast intelligent Least Laxity prioritization against equal division.
5. **AI Energy Manager (`/ai`)**:
   - Ask: *"Why is my charging slow?"* or *"When will my vehicle reach 80%?"*
   - Notice the AI answers strictly grounded on live building load, solar, and vehicle laxity.
   - Click **"📞 Talk to AI Energy Manager"** to trigger automated voice assistant simulation with live transcript!
6. **System Test Dashboard (`/tests`)**: Run all 10 safety tests with verified pass badges.

---

## 🔒 Security & Environment Configuration

All sensitive secrets are kept server-side in `.env`:
```env
GEMINI_API_KEY="your-gemini-api-key"
DATABASE_URL="postgresql://postgres:password@localhost:5432/ev_orchestrator"
OPENMETEO_API_URL="https://api.open-meteo.com/v1/forecast"
SECRET_KEY="production-secret-key"
```
