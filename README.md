# ⚡ Energy Wastage Detector & Sustainability Dashboard

A **future-ready smart energy management system** that allows users to add rooms, calculate energy consumption, detect wastage, estimate carbon footprint, and prepare for AI-powered IoT automation.

---

## 📌 Problem Statement

Buildings often consume electricity even when rooms are unoccupied, leading to:
- Energy wastage
- Higher electricity costs
- Increased carbon emissions

This project detects such inefficiencies and provides **data-driven sustainability insights**.

---

## 🚀 Features (Current Phase)

### ✅ Room Management
- Add rooms dynamically
- Store room area and power capacity

### ✅ Energy Computation Engine
- Total energy consumption (kWh)
- Wasted energy detection
- Electricity cost estimation
- CO₂ emissions calculation

### ✅ Dashboard
- Modern dark UI
- Room-wise calculation results
- Ready for advanced animations and AI insights

---

## 🔮 Planned Features (Future Scope)

- 🔮 AI prediction: *“This room will waste energy in 30 minutes”*
- 🧠 LLM-based root cause analysis (natural language)
- 🌱 Carbon footprint & CO₂ savings meter
- 📄 Auto-generated AI sustainability reports (PDF)
- 📡 IoT integration (ESP32 + MQTT)
- ✨ Futuristic neon UI with motion effects
- ☁️ Cloud deployment with live demo

---

## 🏗️ Tech Stack

### Frontend
- React.js
- Tailwind CSS

### Backend
- FastAPI (Python)
- SQLite (easily replaceable with PostgreSQL)

### AI (Planned)
- Large Language Models (LLMs)
- Predictive analytics

### IoT (Planned)
- ESP32
- MQTT (HiveMQ Cloud)

---

## 🧠 Energy Calculation Logic

```text
Energy Used (kWh) = Max Power (kW) × Hours ON

If Occupancy = 0:
    Wasted Energy = Energy Used
Else:
    Wasted Energy = 0

Cost (₹) = Energy Used × 8
CO₂ Emissions (kg) = Energy Used × 0.82

