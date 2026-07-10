# Wildfire Spread Predictor ????

[![Build Status](https://github.com/ashav/wildfire-predictor/actions/workflows/build.yml/badge.svg)](https://github.com/ashav/wildfire-predictor/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)

A comprehensive, production-ready disaster management platform designed to predict wildfire spread, evaluate real-time telemetry, and provide actionable intelligence for emergency responders. 

> **Themes addressed**: SDG 13 – Climate Action | SDG 11 – Sustainable Cities and Communities

---

## ??? Architecture & Tech Stack

### Frontend (React + Vite)
- **Framework**: React 18 powered by Vite for blazing-fast HMR.
- **Styling**: Tailwind CSS featuring a sleek, dark-mode Glassmorphism aesthetic.
- **Mapping**: `@react-google-maps/api` combined with `deck.gl` for high-performance spatial rendering and heatmap overlays.
- **State & Routing**: `react-router-dom` for seamless navigation.

### Backend (FastAPI + Python)
- **Framework**: FastAPI (Python 3.12) ensuring asynchronous, high-performance endpoint processing.
- **Database**: SQLite with SQLAlchemy ORM.
- **Machine Learning**: Pandas, Scikit-learn, XGBoost pipeline architecture.
- **External Integrations**: NASA FIRMS API (Real-time satellite fire detection) and OpenWeather API (Live meteorological telemetry).

---

## ?? Project Structure

```
wildfire-predictor/
+-- .github/                  # GitHub Actions CI/CD workflows
+-- backend/                  # FastAPI Application
¦   +-- app/
¦   ¦   +-- api/              # REST Endpoints
¦   ¦   +-- core/             # Configuration & Security
¦   ¦   +-- services/         # NASA FIRMS & OpenWeather Integrations
¦   ¦   +-- main.py           # Application Entrypoint
¦   +-- requirements.txt      # Python dependencies
+-- frontend/                 # React UI
¦   +-- src/
¦   ¦   +-- components/       # Reusable UI elements (Map, Search, Layout)
¦   ¦   +-- pages/            # Application Views (Dashboard, LiveMap)
¦   ¦   +-- services/         # Unified Axios API client
¦   +-- package.json          # Node dependencies
+-- dataset/                  # Sample CSV generation scripts
```

---

## ?? Installation & Setup

### 1. Backend (FastAPI)

Ensure you have Python 3.10+ installed.

```bash
cd backend
python -m venv venv

# Activate virtual environment (Windows)
.\venv\Scripts\Activate.ps1
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt

# Environment Setup
cp .env.example .env
# Edit .env and add your API Keys (NASA_API_KEY, OPENWEATHER_API_KEY)

# Run the API server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
API documentation is automatically hosted at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 2. Frontend (React)

Ensure you have Node.js 18+ installed.

```bash
cd frontend

# Environment Setup
cp .env.example .env
# Ensure VITE_API_URL points to your backend (e.g., http://127.0.0.1:8000)
# Add your VITE_GOOGLE_MAPS_API_KEY for spatial rendering

npm install
npm run dev
```
Access the application at [http://localhost:3000](http://localhost:3000).

---

## ?? CI/CD & Deployment

This repository is pre-configured with **GitHub Actions**. Upon every push to the `main` branch, the workflow will automatically:
1. Validate Python backend syntax.
2. Install Node dependencies and execute a production `npm run build` for the frontend.

To deploy to production, simply connect this repository to your preferred hosting provider (e.g., Vercel for Frontend, Render/Heroku for Backend) using the standard build scripts provided.

---

## ?? Core API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Validates system health (DB, API, Model status). |
| `/api/predict` | POST | Generates ML wildfire spread prediction based on input telemetry. |
| `/api/live/dashboard` | GET | Aggregates real-time KPIs for emergency dashboard. |
| `/api/live/fires` | GET | Streams live hotspot data directly from NASA FIRMS. |
| `/search/semantic` | POST | Processes NLP queries to trigger UI components. |

---

## ??? License
This project is licensed under the MIT License - see the LICENSE file for details.

