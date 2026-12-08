from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import secrets
import time
import hmac
from sklearn.ensemble import IsolationForest
from heatmap_astar import build_risk_grid, astar_safe_path, latlon_to_grid, grid_to_latlon, THREATS, START, GOAL
from predictive_threat import fit_and_predict, predicted_risk_grid, get_dashboard_alerts, HISTORY
from threat_detection_ai import threat_ai

app = Flask(__name__)
CORS(app)
app.register_blueprint(threat_ai)
with open('health_model.pkl', 'rb') as f:
    model = pickle.load(f)

LABELS = ['HEALTHY', 'AT_RISK', 'CRITICAL']

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'online', 'model': 'loaded', 'version': '2.0'})
@app.route('/api/gpr-scan-3d', methods=['POST'])
def gpr_scan_3d():
    try:
        data = request.json
        grid_size = data.get('grid_size', 10)
        depth = data.get('depth', 5)

        np.random.seed(42)
        volume = np.random.normal(loc=3, scale=1, size=(grid_size, grid_size, depth))

        anomaly_coords = [(3, 4, 2), (7, 1, 3)]
        for (x, y, z) in anomaly_coords:
            volume[x, y, z] = 18

        flat = volume.reshape(-1, 1)
        clf = IsolationForest(contamination=0.02, random_state=42)
        preds = clf.fit_predict(flat)
        preds = preds.reshape(volume.shape)

        detected = []
        for x in range(grid_size):
            for y in range(grid_size):
                for z in range(depth):
                    if preds[x, y, z] == -1:
                        detected.append({'x': int(x), 'y': int(y), 'z': int(z), 'value': float(volume[x, y, z])})

        return jsonify({'success': True, 'anomalies': detected, 'grid_size': grid_size, 'depth': depth})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
@app.route('/api/vitals', methods=['POST'])
def vitals():
    d = request.json
    try:
        X = np.array([[
            float(d['hr']), float(d['temp']), float(d['o2']),
            float(d['bp_sys']), float(d['bp_dia']),
            float(d['stress']), float(d['hydration'])
        ]])
        pred  = model.predict(X)[0]
        proba = model.predict_proba(X)[0]
        label = LABELS[pred]

        issues = []
        if float(d['hr'])         > 100:   issues.append('Elevated heart rate')
        if float(d['temp'])       > 100.4: issues.append('Fever detected')
        if float(d['o2'])         < 95:    issues.append('Low oxygen saturation')
        if float(d['bp_sys'])     > 145:   issues.append('High blood pressure')
        if float(d['stress'])     > 70:    issues.append('High stress level')
        if float(d['hydration'])  < 40:    issues.append('Severe dehydration')

        if label == 'CRITICAL':
            rec  = 'IMMEDIATE EVACUATION - Medical emergency'
            duty = 'UNFIT - EVACUATE NOW'
        elif label == 'AT_RISK':
            rec  = 'REST + MEDICATION required'
            duty = 'LIMITED DUTY'
        else:
            rec  = 'CONTINUE DUTY'
            duty = 'FIT FOR DUTY'

        return jsonify({
            'success': True,
            'soldier_id': d.get('soldier_id', 'UNKNOWN'),
            'prediction': {
                'status':     label,
                'confidence': round(float(max(proba)) * 100, 1),
                'probabilities': {
                    'HEALTHY':  round(float(proba[0]) * 100, 1),
                    'AT_RISK':  round(float(proba[1]) * 100, 1),
                    'CRITICAL': round(float(proba[2]) * 100, 1),
                },
                'issues':          issu,
                'recommendation':  rec,
                'duty_status':     duty,
                'commander_alert': label != 'HEALTHY',
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 400

@app.route('/api/soldiers', methods=['GET'])
def soldiers():
    return jsonify({'success': True, 'data': [], 'count': 0})

@app.route('/api/soldiers', methods=['POST'])
def add_soldier():
    d = request.json
    return jsonify({'success': True, 'message': f"Soldier {d.get('name','')} added"})

@app.route('/api/risk-heatmap', methods=['GET'])
def risk_heatmap():
    grid = build_risk_grid()
    heat_points = []
    for r in range(grid.shape[0]):
        for c in range(grid.shape[1]):
            if grid[r, c] > 0.05:
                lat, lon = grid_to_latlon(r, c)
                heat_points.append({"lat": lat, "lon": lon, "risk": float(grid[r, c])})
    return jsonify({"heatmap": heat_points, "threats": THREATS})


@app.route('/api/safe-route', methods=['GET'])
def safe_route():
    grid = build_risk_grid()
    start_cell = latlon_to_grid(*START)
    goal_cell = latlon_to_grid(*GOAL)
    path = astar_safe_path(grid, start_cell, goal_cell)
    route = [{"lat": lat, "lon": lon} for lat, lon in (grid_to_latlon(r, c) for r, c in path)]
    return jsonify({"route": route})


@app.route('/api/predicted-threats', methods=['GET'])
def predicted_threats():
    pred_lat, pred_lon, pred_sev = fit_and_predict(HISTORY, minutes_ahead=30)
    grid = predicted_risk_grid(pred_lat, pred_lon, pred_sev)
    alerts = get_dashboard_alerts(grid)
    return jsonify({"predicted_center": {"lat": pred_lat, "lon": pred_lon, "severity": pred_sev}, "alerts": alerts})
# ---------------- OTP ----------------
otp_store = {}          # { purpose: {"otp": "123456", "expires": time, "tries": 0} }
OTP_VALIDITY = 5 * 60   # 5 నిమిషాలు
MAX_TRIES = 5

def make_otp():
    return str(secrets.randbelow(900000) + 100000)

@app.route('/api/send-otp', methods=['POST'])
def send_otp():
    d = request.json or {}
    purpose = d.get('purpose', 'login')
    if purpose not in ('login', 'reset'):
        return jsonify({'ok': False, 'error': 'Invalid purpose'}), 400

    otp = make_otp()
    otp_store[purpose] = {'otp': otp, 'expires': time.time() + OTP_VALIDITY, 'tries': 0}

    # SMS లేకుండా టెస్ట్: OTP టెర్మినల్‌లో కనిపిస్తుంది
    print(f"\n>>> OTP ({purpose}): {otp}\n")
    return jsonify({'ok': True})

@app.route('/api/verify-otp', methods=['POST'])
def verify_otp():
    d = request.json or {}
    purpose = d.get('purpose', 'login')
    entered = str(d.get('otp', ''))
    rec = otp_store.get(purpose)

    if not rec or time.time() > rec['expires']:
        otp_store.pop(purpose, None)
        return jsonify({'ok': False, 'error': 'OTP గడువు ముగిసింది'})

    rec['tries'] += 1
    if rec['tries'] > MAX_TRIES:
        otp_store.pop(purpose, None)
        return jsonify({'ok': False, 'error': 'చాలా ప్రయత్నాలు, మళ్ళీ OTP అడగండి'})

    if not hmac.compare_digest(rec['otp'], entered):
        return jsonify({'ok': False, 'error': 'తప్పు OTP'})

    otp_store.pop(purpose, None)   # ఒకసారి వాడాక చెల్లదు
    return jsonify({'ok': True})
# -------------- OTP END --------------

if __name__ == '__main__':
    print('=' * 45)
    print('  BattleShield AI Backend')
    print('  http://localhost:5000')
    print('  Model: health_model.pkl loaded')
    print('=' * 45)
    app.run(debug=True, host='0.0.0.0', port=5000)
