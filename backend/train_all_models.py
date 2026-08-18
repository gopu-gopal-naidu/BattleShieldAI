# BATTLE SHIELD AI - అన్ని మోడల్స్ ట్రెయినింగ్
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report
import joblib
import os

os.makedirs("models", exist_ok=True)

# ==========================================
# మోడల్ 1 — యూనిఫాం + టెర్రరిస్ట్ + సివిలియన్
# ==========================================
print("\n" + "="*45)
print("  మోడల్ 1: యూనిఫాం డిటెక్షన్ ట్రెయినింగ్...")
print("="*45)

df1 = pd.read_csv("dataset/uniform_dataset.csv")

features1 = ["dominant_color_hue","color_saturation",
             "color_value","has_insignia",
             "has_weapon_visible","is_masked",
             "carrying_bag","group_size",
             "distance_meters"]

X1 = df1[features1]
y1 = df1["threat_label"]

X1_train, X1_test, y1_train, y1_test = train_test_split(
    X1, y1, test_size=0.2, random_state=42)

sc1 = StandardScaler()
X1_train_sc = sc1.fit_transform(X1_train)
X1_test_sc  = sc1.transform(X1_test)

m1 = RandomForestClassifier(n_estimators=100, random_state=42)
m1.fit(X1_train_sc, y1_train)

y1_pred = m1.predict(X1_test_sc)
print(classification_report(y1_test, y1_pred))

joblib.dump(m1,  "models/uniform_model.pkl")
joblib.dump(sc1, "models/uniform_scaler.pkl")
print("✅ uniform_model.pkl సేవ్ అయింది!")

# ==========================================
# మోడల్ 2 — వెహికల్ డిటెక్షన్
# ==========================================
print("\n" + "="*45)
print("  మోడల్ 2: వెహికల్ డిటెక్షన్ ట్రెయినింగ్...")
print("="*45)

df2 = pd.read_csv("dataset/vehicle_dataset.csv")

features2 = ["speed_kmph","size_m2","is_armored",
             "has_weapon_mount","num_occupants",
             "license_known"]

X2 = df2[features2]
y2 = df2["threat_label"]

X2_train, X2_test, y2_train, y2_test = train_test_split(
    X2, y2, test_size=0.2, random_state=42)

sc2 = StandardScaler()
X2_train_sc = sc2.fit_transform(X2_train)
X2_test_sc  = sc2.transform(X2_test)

m2 = RandomForestClassifier(n_estimators=100, random_state=42)
m2.fit(X2_train_sc, y2_train)

y2_pred = m2.predict(X2_test_sc)
print(classification_report(y2_test, y2_pred))

joblib.dump(m2,  "models/vehicle_model.pkl")
joblib.dump(sc2, "models/vehicle_scaler.pkl")
print("✅ vehicle_model.pkl సేవ్ అయింది!")

# ==========================================
# మోడల్ 3 — థర్మల్ డిటెక్షన్
# ==========================================
print("\n" + "="*45)
print("  మోడల్ 3: థర్మల్ డిటెక్షన్ ట్రెయినింగ్...")
print("="*45)

df3 = pd.read_csv("dataset/thermal_dataset.csv")

features3 = ["heat_intensity","object_size_px",
             "movement_speed","heat_spread_area",
             "pulse_rate_bpm","ambient_temp_c",
             "is_grouped"]

X3 = df3[features3]
y3 = df3["detection_label"]

X3_train, X3_test, y3_train, y3_test = train_test_split(
    X3, y3, test_size=0.2, random_state=42)

sc3 = StandardScaler()
X3_train_sc = sc3.fit_transform(X3_train)
X3_test_sc  = sc3.transform(X3_test)

m3 = RandomForestClassifier(n_estimators=100, random_state=42)
m3.fit(X3_train_sc, y3_train)

y3_pred = m3.predict(X3_test_sc)
print(classification_report(y3_test, y3_pred))

joblib.dump(m3,  "models/thermal_model.pkl")
joblib.dump(sc3, "models/thermal_scaler.pkl")
print("✅ thermal_model.pkl సేవ్ అయింది!")

# ==========================================
# మోడల్ 4 — అండర్‌గ్రౌండ్ మైన్స్
# ==========================================
print("\n" + "="*45)
print("  మోడల్ 4: మైన్స్ డిటెక్షన్ ట్రెయినింగ్...")
print("="*45)

df4 = pd.read_csv("dataset/mines_dataset.csv")

features4 = ["soil_density","metal_reading",
             "ground_resistance","depth_cm",
             "object_diameter_cm","magnetic_anomaly",
             "moisture_level","previous_mine_area"]

X4 = df4[features4]
y4 = df4["mine_label"]

X4_train, X4_test, y4_train, y4_test = train_test_split(
    X4, y4, test_size=0.2, random_state=42)

sc4 = StandardScaler()
X4_train_sc = sc4.fit_transform(X4_train)
X4_test_sc  = sc4.transform(X4_test)

m4 = RandomForestClassifier(n_estimators=100, random_state=42)
m4.fit(X4_train_sc, y4_train)

y4_pred = m4.predict(X4_test_sc)
print(classification_report(y4_test, y4_pred))

joblib.dump(m4,  "models/mines_model.pkl")
joblib.dump(sc4, "models/mines_scaler.pkl")
print("✅ mines_model.pkl సేవ్ అయింది!")

# ==========================================
# సారాంశం
# ==========================================
print("\n" + "="*45)
print("  అన్ని మోడల్స్ ట్రెయినింగ్ పూర్తయింది! 🎉")
print("="*45)
print("  models/ ఫోల్డర్‌లో చూడు:")
print("  ✅ uniform_model.pkl")
print("  ✅ vehicle_model.pkl")
print("  ✅ thermal_model.pkl")
print("  ✅ mines_model.pkl")
print("="*45)