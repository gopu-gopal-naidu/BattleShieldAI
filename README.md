# BattleShield AI

A smart system for soldier safety, threat detection, and secure communication, built as an MCA project.

## Features

- **Secure Login:** username and password, followed by a two-step OTP verification on every login. Includes a forgot-password flow with OTP.
- **Health Monitor:** tracks soldier vitals (temperature, oxygen, stress, hydration) and uses an ML model to predict health status (Healthy, At Risk, Critical).
- **Threat Detection:**
  - GPR anomaly detection using Isolation Forest to spot possible buried mines
  - Safe route finding for unmanned ground vehicles using the A* algorithm
  - Minefield danger-zone marking using DBSCAN clustering
- **Silent Communication:** Morse code, radio channels with jamming simulation, and audio steganography.
- **Risk Zone Map:** risk heatmap, AI safe route, and 30-minute threat prediction on a map of India.
- **Friendly Fire Prevention:** position tracking, IFF status, and automatic ceasefire alerts.

## Tech Stack

- **Frontend:** React, Three.js, Leaflet
- **Backend:** Python, Flask
- **ML:** scikit-learn (Isolation Forest, DBSCAN), A* pathfinding

## Project Structure

```
BattleShieldAI/
├── backend/    Flask server and ML models
└── frontend/   React app
```

## How to Run

### Backend

```bash
cd backend
pip install flask flask-cors scikit-learn numpy
python app.py
```

The server runs on http://localhost:5000

### Frontend

```bash
cd frontend
npm install
npm start
```

The app opens at http://localhost:3000

## Note on OTP

In development mode, the OTP is printed in the backend terminal instead of being sent as an SMS. An SMS service can be connected for production use.

## Note on Data

Soldier data, threat alerts, and some live feeds are simulated for demonstration purposes.

## Author

G Gopala Rao
