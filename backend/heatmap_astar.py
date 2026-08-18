"""
Risk Zone Mapping - Module 1
Dynamic Risk Heatmapping & Safe Route Engine

Architecture:
1. Threats (mines/enemy sightings) are plotted as lat/lon points.
2. A grid is overlaid on the operational area. Each cell's risk score
   is computed using a Gaussian "danger decay" from every nearby threat
   (closer threats = higher risk, risk fades with distance).
3. Folium renders this grid as a heatmap layer on a real India basemap.
4. A* runs on the SAME grid, treating high-risk cells as high-cost
   (not simply blocked) so the soldier prefers to go AROUND danger
   rather than getting stuck if the whole map is risky.

This is pure software / mock data - no IoT hardware required.
"""

import numpy as np
import heapq
import folium
from folium.plugins import HeatMap

# ----------------------------------------------------------------------
# 1. MOCK DATA - Replace with real intel feed / DB query later
# ----------------------------------------------------------------------

# Operational area bounding box (mock - somewhere in India, e.g. border sector)
LAT_MIN, LAT_MAX = 32.20, 32.40      # ~22km north-south
LON_MIN, LON_MAX = 74.90, 75.10      # ~20km east-west

GRID_SIZE = 40  # 40x40 cells -> ~500m per cell

# Mock threats: (lat, lon, severity 0-1)
THREATS = [
    (32.31, 74.95, 1.0),   # confirmed minefield
    (32.28, 75.03, 0.8),   # enemy sighting
    (32.35, 74.98, 0.6),   # suspected IED
    (32.25, 75.07, 0.9),   # artillery range
]

# Soldier start / destination (lat, lon)
START = (32.21, 74.91)
GOAL = (32.39, 75.08)


# ----------------------------------------------------------------------
# 2. BUILD RISK GRID
# ----------------------------------------------------------------------

def latlon_to_grid(lat, lon):
    """Convert real coordinates to grid cell indices."""
    row = int((lat - LAT_MIN) / (LAT_MAX - LAT_MIN) * (GRID_SIZE - 1))
    col = int((lon - LON_MIN) / (LON_MAX - LON_MIN) * (GRID_SIZE - 1))
    return max(0, min(GRID_SIZE - 1, row)), max(0, min(GRID_SIZE - 1, col))


def grid_to_latlon(row, col):
    """Convert grid cell back to real coordinates (cell center)."""
    lat = LAT_MIN + (row / (GRID_SIZE - 1)) * (LAT_MAX - LAT_MIN)
    lon = LON_MIN + (col / (GRID_SIZE - 1)) * (LON_MAX - LON_MIN)
    return lat, lon


def build_risk_grid():
    """
    Gaussian decay risk model:
    risk(cell) = sum over all threats of severity * exp(-distance^2 / (2*sigma^2))
    Result normalized to 0-1.
    """
    grid = np.zeros((GRID_SIZE, GRID_SIZE))
    sigma = 4.0  # controls how far danger 'spreads' from a threat, in cells

    for t_lat, t_lon, severity in THREATS:
        t_row, t_col = latlon_to_grid(t_lat, t_lon)
        for r in range(GRID_SIZE):
            for c in range(GRID_SIZE):
                dist_sq = (r - t_row) ** 2 + (c - t_col) ** 2
                grid[r, c] += severity * np.exp(-dist_sq / (2 * sigma ** 2))

    # Normalize 0-1
    if grid.max() > 0:
        grid = grid / grid.max()
    return grid


# ----------------------------------------------------------------------
# 3. A* SAFE ROUTE ENGINE
# ----------------------------------------------------------------------

def heuristic(a, b):
    return np.hypot(a[0] - b[0], a[1] - b[1])


def astar_safe_path(risk_grid, start_cell, goal_cell, risk_weight=15.0):
    """
    Standard A* where move cost = 1 (distance) + risk_weight * risk(cell).
    risk_weight controls how strongly the soldier avoids danger:
      - low value -> shortest path, ignores risk
      - high value -> long detours to stay safe
    """
    rows, cols = risk_grid.shape
    open_set = [(0, start_cell)]
    came_from = {}
    g_score = {start_cell: 0}

    neighbors = [(-1, 0), (1, 0), (0, -1), (0, 1),
                 (-1, -1), (-1, 1), (1, -1), (1, 1)]

    while open_set:
        _, current = heapq.heappop(open_set)

        if current == goal_cell:
            path = [current]
            while current in came_from:
                current = came_from[current]
                path.append(current)
            return path[::-1]

        for dr, dc in neighbors:
            neighbor = (current[0] + dr, current[1] + dc)
            if not (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols):
                continue

            step_cost = heuristic(current, neighbor)
            cell_risk = risk_grid[neighbor[0], neighbor[1]]
            move_cost = step_cost + risk_weight * cell_risk

            tentative_g = g_score[current] + move_cost

            if neighbor not in g_score or tentative_g < g_score[neighbor]:
                g_score[neighbor] = tentative_g
                came_from[neighbor] = current
                f_score = tentative_g + heuristic(neighbor, goal_cell)
                heapq.heappush(open_set, (f_score, neighbor))

    return None  # no path found (shouldn't happen on an open grid)


# ----------------------------------------------------------------------
# 4. FOLIUM RENDER - real India basemap + heatmap + safe route
# ----------------------------------------------------------------------

def render_map(risk_grid, path_cells, output_file="risk_zone_map.html"):
    center_lat = (LAT_MIN + LAT_MAX) / 2
    center_lon = (LON_MIN + LON_MAX) / 2

    m = folium.Map(location=[center_lat, center_lon], zoom_start=11,
                    tiles="OpenStreetMap")

    # --- Heatmap layer from risk grid ---
    heat_data = []
    for r in range(GRID_SIZE):
        for c in range(GRID_SIZE):
            if risk_grid[r, c] > 0.05:  # skip near-zero noise
                lat, lon = grid_to_latlon(r, c)
                heat_data.append([lat, lon, float(risk_grid[r, c])])

    HeatMap(heat_data, radius=18, blur=22, max_zoom=13).add_to(m)

    # --- Threat markers ---
    for t_lat, t_lon, severity in THREATS:
        folium.CircleMarker(
            location=[t_lat, t_lon],
            radius=6,
            color="red",
            fill=True,
            fill_color="red",
            popup=f"Threat (severity {severity})",
        ).add_to(m)

    # --- Safe route from A* ---
    if path_cells:
        route_latlon = [grid_to_latlon(r, c) for r, c in path_cells]
        folium.PolyLine(route_latlon, color="lime", weight=4,
                         tooltip="AI-computed Safe Route").add_to(m)

    folium.Marker(START, popup="Start", icon=folium.Icon(color="blue")).add_to(m)
    folium.Marker(GOAL, popup="Objective", icon=folium.Icon(color="green")).add_to(m)

    m.save(output_file)
    print(f"Map saved to {output_file}")


# ----------------------------------------------------------------------
# 5. RUN
# ----------------------------------------------------------------------

if __name__ == "__main__":
    risk_grid = build_risk_grid()

    start_cell = latlon_to_grid(*START)
    goal_cell = latlon_to_grid(*GOAL)

    safe_path = astar_safe_path(risk_grid, start_cell, goal_cell, risk_weight=15.0)

    if safe_path:
        print(f"Safe path found with {len(safe_path)} steps.")
    else:
        print("No path found.")

    render_map(risk_grid, safe_path)
