"""
Risk Zone Mapping - Module 2
Predictive Threat Expansion Model

Architecture:
1. We keep a short history of threat sightings, each tagged with
   (lat, lon, timestamp, severity). This simulates a feed coming from
   Threat Detection module / recon reports.
2. For each grid sector, we fit a simple linear trend of "risk over time"
   using the last N observations near that sector (density-weighted).
3. We extrapolate 30 minutes into the future -> sectors whose predicted
   risk crosses a threshold get flagged "Will become HIGH RISK".
4. Output feeds a mock dashboard (JSON + printed table) that the
   frontend (React) can poll and highlight on the map.

Uses scikit-learn LinearRegression per-sector as a lightweight,
explainable trend model (no heavy training data needed - good for
a scenario with sparse mock intel).
"""

import numpy as np
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression

# ----------------------------------------------------------------------
# 1. MOCK HISTORICAL THREAT MOVEMENT DATA
# Each entry: (lat, lon, severity, minutes_ago)
# Imagine a patrol/drone has been reporting sightings drifting east+north
# over the last hour -> we expect it to keep moving that direction.
# ----------------------------------------------------------------------

now = datetime.now()

HISTORY = [
    (34.05, 74.76, 0.4, 60),
    (34.06, 74.775, 0.5, 45),
    (34.07, 74.79, 0.55, 30),
    (34.08, 74.805, 0.65, 15),
    (34.09, 74.82, 0.75, 0),   # most recent sighting
]

GRID_SIZE = 40
LAT_MIN, LAT_MAX = 33.98, 34.18
LON_MIN, LON_MAX = 74.70, 74.90


def latlon_to_grid(lat, lon):
    row = int((lat - LAT_MIN) / (LAT_MAX - LAT_MIN) * (GRID_SIZE - 1))
    col = int((lon - LON_MIN) / (LON_MAX - LON_MIN) * (GRID_SIZE - 1))
    return max(0, min(GRID_SIZE - 1, row)), max(0, min(GRID_SIZE - 1, col))


def grid_to_latlon(row, col):
    lat = LAT_MIN + (row / (GRID_SIZE - 1)) * (LAT_MAX - LAT_MIN)
    lon = LON_MIN + (col / (GRID_SIZE - 1)) * (LON_MAX - LON_MIN)
    return lat, lon


# ----------------------------------------------------------------------
# 2. FIT TREND MODELS - separate regression for lat drift, lon drift,
#    and severity growth, all vs time. This lets us extrapolate WHERE
#    the threat center will be AND how severe it'll be in 30 min.
# ----------------------------------------------------------------------

def fit_and_predict(history, minutes_ahead=30):
    """
    history: list of (lat, lon, severity, minutes_ago)
    Returns predicted (lat, lon, severity) at minutes_ahead into the future.
    """
    # X = time (convert "minutes_ago" to a normal increasing timeline)
    times = np.array([[-m] for (_, _, _, m) in history])  # -60,-45,...,0
    lats = np.array([lat for (lat, _, _, _) in history])
    lons = np.array([lon for (_, lon, _, _) in history])
    sevs = np.array([s for (_, _, s, _) in history])

    lat_model = LinearRegression().fit(times, lats)
    lon_model = LinearRegression().fit(times, lons)
    sev_model = LinearRegression().fit(times, sevs)

    future_t = np.array([[minutes_ahead]])  # 30 min after most recent (t=0)

    pred_lat = float(lat_model.predict(future_t)[0])
    pred_lon = float(lon_model.predict(future_t)[0])
    pred_sev = float(np.clip(sev_model.predict(future_t)[0], 0, 1))

    return pred_lat, pred_lon, pred_sev


# ----------------------------------------------------------------------
# 3. BUILD "FUTURE RISK" GRID from the predicted threat position,
#    same Gaussian decay approach as Module 1, so it overlays cleanly.
# ----------------------------------------------------------------------

def predicted_risk_grid(pred_lat, pred_lon, pred_severity, sigma=4.0):
    grid = np.zeros((GRID_SIZE, GRID_SIZE))
    p_row, p_col = latlon_to_grid(pred_lat, pred_lon)

    for r in range(GRID_SIZE):
        for c in range(GRID_SIZE):
            dist_sq = (r - p_row) ** 2 + (c - p_col) ** 2
            grid[r, c] = pred_severity * np.exp(-dist_sq / (2 * sigma ** 2))

    return grid


# ----------------------------------------------------------------------
# 4. FLAG SECTORS CROSSING "HIGH RISK" THRESHOLD -> mock dashboard feed
# ----------------------------------------------------------------------

HIGH_RISK_THRESHOLD = 0.55


def get_dashboard_alerts(grid):
    """Returns list of dicts ready to be sent as JSON to the React dashboard."""
    alerts = []
    for r in range(GRID_SIZE):
        for c in range(GRID_SIZE):
            if grid[r, c] >= HIGH_RISK_THRESHOLD:
                lat, lon = grid_to_latlon(r, c)
                alerts.append({
                    "sector": f"R{r}C{c}",
                    "lat": round(lat, 5),
                    "lon": round(lon, 5),
                    "predicted_risk": round(float(grid[r, c]), 2),
                    "eta_minutes": 30,
                    "status": "PREDICTED_HIGH_RISK",
                })
    return alerts


# ----------------------------------------------------------------------
# 5. RUN
# ----------------------------------------------------------------------

if __name__ == "__main__":
    pred_lat, pred_lon, pred_sev = fit_and_predict(HISTORY, minutes_ahead=30)
    print(f"Predicted threat center in 30 min: "
          f"({pred_lat:.5f}, {pred_lon:.5f}), severity={pred_sev:.2f}")

    future_grid = predicted_risk_grid(pred_lat, pred_lon, pred_sev)
    alerts = get_dashboard_alerts(future_grid)

    print(f"\n{len(alerts)} sectors predicted to become HIGH RISK "
          f"in the next 30 minutes:\n")
    for a in alerts[:10]:  # print first 10 for readability
        print(a)

    # This 'alerts' list is what you'd return from a Flask endpoint,
    # e.g. @app.route('/api/predicted-threats') -> jsonify(alerts)
