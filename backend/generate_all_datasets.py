import pandas as pd
import numpy as np
import os

np.random.seed(42)
os.makedirs("dataset", exist_ok=True)
os.makedirs("models",  exist_ok=True)
os.makedirs("logs",    exist_ok=True)

print("డేటాసెట్లు తయారు చేస్తున్నాం...")

records = []
for _ in range(1000):
    label = np.random.choice(
        ["FRIENDLY","THREAT","TERRORIST",
         "CIVILIAN","ARMED_CIVILIAN","MONITOR"],
        p=[0.25, 0.20, 0.15, 0.20, 0.10, 0.10]
    )
    if label == "FRIENDLY":
        rec = {
            "dominant_color_hue":  np.random.uniform(25, 45),
            "color_saturation":    np.random.uniform(40, 180),
            "color_value":         np.random.uniform(40, 140),
            "has_insignia":        1,
            "has_weapon_visible":  np.random.randint(0, 2),
            "is_masked":           0,
            "carrying_bag":        np.random.randint(0, 2),
            "group_size":          np.random.randint(1, 10),
            "distance_meters":     np.random.uniform(5, 500),
            "threat_label":        label
        }
    elif label == "THREAT":
        rec = {
            "dominant_color_hue":  np.random.uniform(15, 35),
            "color_saturation":    np.random.uniform(30, 160),
            "color_value":         np.random.uniform(30, 120),
            "has_insignia":        np.random.randint(0, 2),
            "has_weapon_visible":  1,
            "is_masked":           np.random.randint(0, 2),
            "carrying_bag":        np.random.randint(0, 2),
            "group_size":          np.random.randint(1, 8),
            "distance_meters":     np.random.uniform(5, 300),
            "threat_label":        label
        }
    elif label == "TERRORIST":
        rec = {
            "dominant_color_hue":  np.random.uniform(10, 30),
            "color_saturation":    np.random.uniform(10, 80),
            "color_value":         np.random.uniform(20, 100),
            "has_insignia":        0,
            "has_weapon_visible":  1,
            "is_masked":           1,
            "carrying_bag":        1,
            "group_size":          np.random.randint(1, 6),
            "distance_meters":     np.random.uniform(5, 200),
            "threat_label":        label
        }
    elif label == "CIVILIAN":
        rec = {
            "dominant_color_hue":  np.random.uniform(0, 180),
            "color_saturation":    np.random.uniform(10, 120),
            "color_value":         np.random.uniform(80, 180),
            "has_insignia":        0,
            "has_weapon_visible":  0,
            "is_masked":           0,
            "carrying_bag":        np.random.randint(0, 2),
            "group_size":          np.random.randint(1, 15),
            "distance_meters":     np.random.uniform(5, 500),
            "threat_label":        label
        }
    elif label == "ARMED_CIVILIAN":
        rec = {
            "dominant_color_hue":  np.random.uniform(0, 180),
            "color_saturation":    np.random.uniform(10, 120),
            "color_value":         np.random.uniform(80, 180),
            "has_insignia":        0,
            "has_weapon_visible":  1,
            "is_masked":           np.random.randint(0, 2),
            "carrying_bag":        np.random.randint(0, 2),
            "group_size":          np.random.randint(1, 5),
            "distance_meters":     np.random.uniform(5, 300),
            "threat_label":        label
        }
    else:
        rec = {
            "dominant_color_hue":  np.random.uniform(20, 50),
            "color_saturation":    np.random.uniform(30, 150),
            "color_value":         np.random.uniform(35, 140),
            "has_insignia":        np.random.randint(0, 2),
            "has_weapon_visible":  np.random.randint(0, 2),
            "is_masked":           0,
            "carrying_bag":        np.random.randint(0, 2),
            "group_size":          np.random.randint(1, 10),
            "distance_meters":     np.random.uniform(5, 500),
            "threat_label":        label
        }
    records.append(rec)

df_uniform = pd.DataFrame(records)
df_uniform.to_csv("dataset/uniform_dataset.csv", index=False)
print("✅ uniform_dataset.csv తయారైంది!")

n2 = 600
vehicle_data = {
    "speed_kmph":       np.random.uniform(0, 120, n2),
    "size_m2":          np.random.uniform(1, 50, n2),
    "is_armored":       np.random.randint(0, 2, n2),
    "has_weapon_mount": np.random.randint(0, 2, n2),
    "num_occupants":    np.random.randint(1, 12, n2),
    "license_known":    np.random.randint(0, 2, n2),
    "vehicle_type":     np.random.choice(
                          ["military_truck","civilian_car",
                           "tank","armored_vehicle",
                           "bicycle"], n2),
    "direction":        np.random.choice(
                          ["towards_border","away",
                           "parallel"], n2),
}
df_v = pd.DataFrame(vehicle_data)

def vlabel(row):
    if row["vehicle_type"] in ["tank","armored_vehicle"] \
       or row["has_weapon_mount"] == 1:
        return "THREAT_VEHICLE"
    elif row["vehicle_type"] in ["civilian_car","bicycle"] \
         and row["license_known"] == 1:
        return "CIVILIAN_VEHICLE"
    else:
        return "UNKNOWN_VEHICLE"

df_v["threat_label"] = df_v.apply(vlabel, axis=1)
df_v.to_csv("dataset/vehicle_dataset.csv", index=False)
print("✅ vehicle_dataset.csv తయారైంది!")

n3 = 600
df_t = pd.DataFrame({
    "heat_intensity":   np.random.uniform(30, 100, n3),
    "object_size_px":   np.random.uniform(10, 500, n3),
    "movement_speed":   np.random.uniform(0, 15, n3),
    "heat_spread_area": np.random.uniform(0.1, 20, n3),
    "pulse_rate_bpm":   np.random.uniform(50, 120, n3),
    "ambient_temp_c":   np.random.uniform(10, 45, n3),
    "is_grouped":       np.random.randint(0, 2, n3),
})

def tlabel(row):
    if 55 <= row["heat_intensity"] <= 80 \
       and row["pulse_rate_bpm"] > 60:
        return "GROUP_HUMAN" if row["is_grouped"] \
               else "SINGLE_HUMAN"
    elif row["heat_intensity"] > 80:
        return "VEHICLE_ENGINE"
    elif row["heat_intensity"] < 40:
        return "BACKGROUND"
    else:
        return "UNKNOWN_HEAT"

df_t["detection_label"] = df_t.apply(tlabel, axis=1)
df_t.to_csv("dataset/thermal_dataset.csv", index=False)
print("✅ thermal_dataset.csv తయారైంది!")

n4 = 600
df_m = pd.DataFrame({
    "soil_density":       np.random.uniform(1.0, 3.0, n4),
    "metal_reading":      np.random.uniform(0, 100, n4),
    "ground_resistance":  np.random.uniform(10, 500, n4),
    "depth_cm":           np.random.uniform(5, 100, n4),
    "object_diameter_cm": np.random.uniform(5, 40, n4),
    "magnetic_anomaly":   np.random.uniform(0, 1, n4),
    "moisture_level":     np.random.uniform(10, 90, n4),
    "previous_mine_area": np.random.randint(0, 2, n4),
})

def mlabel(row):
    score = 0
    if row["metal_reading"] > 60:      score += 3
    if row["magnetic_anomaly"] > 0.6:  score += 3
    if row["depth_cm"] < 30:           score += 2
    if row["previous_mine_area"] == 1: score += 2
    if row["object_diameter_cm"] < 20: score += 1
    if score >= 7:   return "MINE_DETECTED"
    elif score >= 4: return "SUSPECT_OBJECT"
    else:            return "CLEAR"

df_m["mine_label"] = df_m.apply(mlabel, axis=1)
df_m.to_csv("dataset/mines_dataset.csv", index=False)
print("✅ mines_dataset.csv తయారైంది!")

print("\n✅ అన్నీ తయారయ్యాయి! dataset/ ఫోల్డర్ చూడు")