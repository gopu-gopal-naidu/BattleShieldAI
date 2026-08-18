from flask import Blueprint, request, jsonify
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.cluster import DBSCAN
from scipy.spatial import ConvexHull
import heapq

threat_ai = Blueprint('threat_ai', __name__)

# ---------- 2. GPR Anomaly Detection ----------
@threat_ai.route('/api/gpr-scan', methods=['POST'])
def gpr_scan():
    data = request.json
    signal = np.array(data.get('signal', [])).reshape(-1, 1)
    if len(signal) < 5:
        return jsonify({'success': False, 'error': 'Need at least 5 signal points'}), 400
    model = IsolationForest(contamination=0.05, random_state=42)
    model.fit(signal)
    preds = model.predict(signal)
    anomalies = np.where(preds == -1)[0].tolist()
    return jsonify({'success': True, 'anomaly_indices': anomalies})

# ---------- 3. UGV A* Safe Route ----------
def astar(grid, start, end):
    rows, cols = len(grid), len(grid[0])
    def h(a, b): return abs(a[0]-b[0]) + abs(a[1]-b[1])
    open_set = [(0, start)]
    came_from = {}
    g_score = {start: 0}
    while open_set:
        _, current = heapq.heappop(open_set)
        if current == end:
            path = [current]
            while current in came_from:
                current = came_from[current]
                path.append(current)
            return path[::-1]
        for dx, dy in [(-1,0),(1,0),(0,-1),(0,1)]:
            neighbor = (current[0]+dx, current[1]+dy)
            if 0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols and grid[neighbor[0]][neighbor[1]] == 0:
                tentative_g = g_score[current] + 1
                if neighbor not in g_score or tentative_g < g_score[neighbor]:
                    g_score[neighbor] = tentative_g
                    heapq.heappush(open_set, (tentative_g + h(neighbor, end), neighbor))
                    came_from[neighbor] = current
    return None

@threat_ai.route('/api/ugv-route', methods=['POST'])
def ugv_route():
    data = request.json
    grid = data.get('grid')
    start = tuple(data.get('start'))
    end = tuple(data.get('end'))
    path = astar(grid, start, end)
    if path is None:
        return jsonify({'success': False, 'error': 'No safe path found'})
    return jsonify({'success': True, 'path': path})

# ---------- 4. Digital Minefield Marking (DBSCAN) ----------
@threat_ai.route('/api/danger-zones', methods=['POST'])
def danger_zones():
    data = request.json
    coords = np.array(data.get('mine_coords', []))
    if len(coords) < 2:
        return jsonify({'success': False, 'error': 'Need at least 2 points'}), 400
    db = DBSCAN(eps=1.5, min_samples=2).fit(coords)
    labels = db.labels_
    zones = []
    for cid in set(labels):
        if cid == -1:
            continue
        pts = coords[labels == cid]
        if len(pts) >= 3:
            hull = ConvexHull(pts)
            boundary = pts[hull.vertices].tolist()
        else:
            boundary = pts.tolist()
        zones.append({'cluster': int(cid), 'boundary_points': boundary})
    return jsonify({'success': True, 'danger_zones': zones})