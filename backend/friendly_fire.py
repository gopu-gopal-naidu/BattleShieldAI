# ==================================================
# BATTLE SHIELD AI - Module 5
# Friendly Fire Prevention — Complete IFF System
# Regiment Zones + Civilian + Terrorist Detection
# ==================================================

import cv2
import datetime
import math

# ==================================================
# REGIMENT ZONES — India Border
# ==================================================

REGIMENT_ZONES = {
    "KASHMIR_ZONE": {
        "zone_name"  : "Kashmir Valley Zone",
        "regiment"   : "21 Rajput Regiment + 13 JAK Rifles",
        "commander"  : "Brigadier Deepak Singh",
        "threat_level": "HIGH",
        "lat_range"  : (33.5, 35.0),
        "lon_range"  : (74.0, 75.5),
    },
    "SIACHEN_ZONE": {
        "zone_name"  : "Siachen Glacier Zone",
        "regiment"   : "Siachen Warriors + HQ 102 Inf Bde",
        "commander"  : "Colonel Ravi Kumar",
        "threat_level": "CRITICAL",
        "lat_range"  : (35.0, 36.0),
        "lon_range"  : (76.5, 77.5),
    },
    "PUNJAB_ZONE": {
        "zone_name"  : "Punjab Border Zone",
        "regiment"   : "Punjab Regiment + BSF",
        "commander"  : "Major Arjun Kapoor",
        "threat_level": "HIGH",
        "lat_range"  : (31.0, 32.5),
        "lon_range"  : (74.0, 75.0),
    },
    "RAJASTHAN_ZONE": {
        "zone_name"  : "Rajasthan Desert Zone",
        "regiment"   : "Rajputana Rifles + Desert Corps",
        "commander"  : "Colonel Suresh Mehta",
        "threat_level": "MEDIUM",
        "lat_range"  : (26.0, 28.5),
        "lon_range"  : (69.0, 72.0),
    },
    "ARUNACHAL_ZONE": {
        "zone_name"  : "Arunachal Pradesh Zone",
        "regiment"   : "8 Gorkha Rifles + Assam Regiment",
        "commander"  : "Brigadier Mohan Thapa",
        "threat_level": "HIGH",
        "lat_range"  : (27.0, 29.0),
        "lon_range"  : (92.0, 96.0),
    },
    "GALWAN_ZONE": {
        "zone_name"  : "Galwan Valley Zone",
        "regiment"   : "Special Forces + ITBP",
        "commander"  : "Colonel Vikram Negi",
        "threat_level": "CRITICAL",
        "lat_range"  : (34.0, 35.5),
        "lon_range"  : (77.5, 79.0),
    },
    "NEPAL_ZONE": {
        "zone_name"  : "Nepal Border Zone",
        "regiment"   : "Bihar Regiment + SSB",
        "commander"  : "Major Pradeep Yadav",
        "threat_level": "LOW",
        "lat_range"  : (26.5, 28.5),
        "lon_range"  : (80.0, 88.0),
    },
    "MARITIME_ZONE": {
        "zone_name"  : "Maritime South Zone",
        "regiment"   : "Indian Navy + Coast Guard",
        "commander"  : "Captain Rajan Pillai",
        "threat_level": "MEDIUM",
        "lat_range"  : (8.0, 12.0),
        "lon_range"  : (76.0, 80.0),
    },
}

# ==================================================
# SOLDIER DATABASE
# ==================================================

ALL_PERSONS = {

    # ===== INDIAN ARMY SOLDIERS =====
    "IA-2024-001": {
        "name"    : "Arjun Kumar Singh",
        "rank"    : "Captain",
        "unit"    : "21 Rajput Regiment",
        "zone"    : "KASHMIR_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 34.08, "lon": 74.79,
        "status"  : "ACTIVE"
    },
    "IA-2024-002": {
        "name"    : "Vikram Batra",
        "rank"    : "Lieutenant",
        "unit"    : "13 JAK Rifles",
        "zone"    : "KASHMIR_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 34.09, "lon": 74.80,
        "status"  : "ACTIVE"
    },
    "IA-2024-003": {
        "name"    : "Suresh Nair",
        "rank"    : "Major",
        "unit"    : "8 Gorkha Rifles",
        "zone"    : "ARUNACHAL_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 27.90, "lon": 93.60,
        "status"  : "ACTIVE"
    },
    "IA-2024-004": {
        "name"    : "Ravi Shankar",
        "rank"    : "Havildar",
        "unit"    : "Rajputana Rifles",
        "zone"    : "RAJASTHAN_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 27.02, "lon": 70.91,
        "status"  : "ACTIVE"
    },
    "IA-2024-005": {
        "name"    : "Mohan Das",
        "rank"    : "Naik",
        "unit"    : "Punjab Regiment",
        "zone"    : "PUNJAB_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 31.60, "lon": 74.57,
        "status"  : "ACTIVE"
    },
    "IA-2024-006": {
        "name"    : "Deepak Chauhan",
        "rank"    : "Colonel",
        "unit"    : "Special Forces",
        "zone"    : "GALWAN_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 34.68, "lon": 78.15,
        "status"  : "ACTIVE"
    },
    "IA-2024-007": {
        "name"    : "Rajesh Verma",
        "rank"    : "Sepoy",
        "unit"    : "Bihar Regiment",
        "zone"    : "NEPAL_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 27.46, "lon": 83.98,
        "status"  : "ACTIVE"
    },
    "IA-2024-008": {
        "name"    : "Pradeep Rao",
        "rank"    : "Brigadier",
        "unit"    : "Southern Command",
        "zone"    : "MARITIME_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 9.28,  "lon": 79.31,
        "status"  : "ACTIVE"
    },
    "IA-2024-009": {
        "name"    : "Harpreet Singh",
        "rank"    : "Captain",
        "unit"    : "Punjab Regiment",
        "zone"    : "PUNJAB_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 31.55, "lon": 74.52,
        "status"  : "ACTIVE"
    },
    "IA-2024-010": {
        "name"    : "Ramesh Gupta",
        "rank"    : "Major",
        "unit"    : "Siachen Warriors",
        "zone"    : "SIACHEN_ZONE",
        "type"    : "INDIAN_SOLDIER",
        "lat"     : 35.42, "lon": 76.95,
        "status"  : "ACTIVE"
    },

    # ===== BORDER CIVILIANS =====
    "CIV-K-001": {
        "name"    : "Mohammad Yusuf",
        "type"    : "BORDER_CIVILIAN",
        "zone"    : "KASHMIR_ZONE",
        "village" : "Uri Village, Kashmir",
        "lat"     : 34.05, "lon": 74.75,
        "status"  : "RESIDENT"
    },
    "CIV-K-002": {
        "name"    : "Fatima Begum",
        "type"    : "BORDER_CIVILIAN",
        "zone"    : "KASHMIR_ZONE",
        "village" : "Kupwara District",
        "lat"     : 34.52, "lon": 74.25,
        "status"  : "RESIDENT"
    },
    "CIV-R-001": {
        "name"    : "Ramji Lal",
        "type"    : "BORDER_CIVILIAN",
        "zone"    : "RAJASTHAN_ZONE",
        "village" : "Jaisalmer Border Village",
        "lat"     : 27.01, "lon": 70.90,
        "status"  : "RESIDENT"
    },
    "CIV-P-001": {
        "name"    : "Gurpreet Kaur",
        "type"    : "BORDER_CIVILIAN",
        "zone"    : "PUNJAB_ZONE",
        "village" : "Attari Village, Punjab",
        "lat"     : 31.59, "lon": 74.54,
        "status"  : "RESIDENT"
    },
    "CIV-A-001": {
        "name"    : "Dorje Tsering",
        "type"    : "BORDER_CIVILIAN",
        "zone"    : "ARUNACHAL_ZONE",
        "village" : "Tawang District",
        "lat"     : 27.58, "lon": 91.86,
        "status"  : "RESIDENT"
    },

    # ===== TERRORISTS =====
    "TRR-001": {
        "name"    : "Unknown Militant X1",
        "type"    : "TERRORIST",
        "zone"    : "KASHMIR_ZONE",
        "group"   : "Unknown Armed Group",
        "lat"     : 34.10, "lon": 74.82,
        "status"  : "WANTED",
        "threat"  : "HIGH"
    },
    "TRR-002": {
        "name"    : "Unknown Militant X2",
        "type"    : "TERRORIST",
        "zone"    : "PUNJAB_ZONE",
        "group"   : "Cross Border Infiltrator",
        "lat"     : 31.62, "lon": 74.59,
        "status"  : "WANTED",
        "threat"  : "CRITICAL"
    },
    "TRR-003": {
        "name"    : "Unknown Militant X3",
        "type"    : "TERRORIST",
        "zone"    : "KASHMIR_ZONE",
        "group"   : "Border Insurgent",
        "lat"     : 34.15, "lon": 74.85,
        "status"  : "WANTED",
        "threat"  : "HIGH"
    },

    # ===== ENEMY SOLDIERS =====
    "PAK-ENM-001": {
        "name"    : "Unknown Soldier X1",
        "type"    : "ENEMY_SOLDIER",
        "country" : "Pakistan",
        "uniform" : "Woodland Camo Dark",
        "lat"     : 31.52, "lon": 74.35,
        "status"  : "DETECTED"
    },
    "CHN-ENM-001": {
        "name"    : "Unknown Soldier X2",
        "type"    : "ENEMY_SOLDIER",
        "country" : "China PLA",
        "uniform" : "Type-07 Grey Digital",
        "lat"     : 34.70, "lon": 78.20,
        "status"  : "DETECTED"
    },
    "AFG-ENM-001": {
        "name"    : "Unknown Soldier X3",
        "type"    : "ENEMY_SOLDIER",
        "country" : "Afghanistan",
        "uniform" : "MultiCam Brown",
        "lat"     : 34.50, "lon": 69.20,
        "status"  : "DETECTED"
    },
}

# Fire log
fire_log = []

# ==================================================
# STEP 1 - Distance calculator
# ==================================================

def distance(lat1, lon1, lat2, lon2):
    R    = 6371000
    p1   = math.radians(lat1)
    p2   = math.radians(lat2)
    dp   = math.radians(lat2-lat1)
    dl   = math.radians(lon2-lon1)
    a    = (math.sin(dp/2)**2 +
            math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2)
    return round(R*2*math.atan2(math.sqrt(a),math.sqrt(1-a)))

# ==================================================
# STEP 2 - Get zone for a location
# ==================================================

def get_zone(lat, lon):
    for zid, z in REGIMENT_ZONES.items():
        if (z["lat_range"][0] <= lat <= z["lat_range"][1] and
            z["lon_range"][0] <= lon <= z["lon_range"][1]):
            return zid, z
    return "UNKNOWN_ZONE", {}

# ==================================================
# STEP 3 - IFF Fire Check
# ==================================================

def iff_fire_check(shooter_id, target_id):
    ts = datetime.datetime.now().strftime(
        "%Y-%m-%d %H:%M:%S")

    if shooter_id not in ALL_PERSONS:
        return {"action":"BLOCK",
                "message":f"Shooter {shooter_id} NOT found!",
                "timestamp":ts}

    if target_id not in ALL_PERSONS:
        return {"action":"HOLD_FIRE",
                "message":f"Target {target_id} NOT found! Hold fire!",
                "timestamp":ts}

    shooter = ALL_PERSONS[shooter_id]
    target  = ALL_PERSONS[target_id]
    dist    = distance(shooter["lat"],shooter["lon"],
                       target["lat"], target["lon"])

    # Get zone info
    _, shooter_zone = get_zone(shooter["lat"],shooter["lon"])
    _, target_zone  = get_zone(target["lat"], target["lon"])

    result = {
        "shooter_id"  : shooter_id,
        "shooter_name": shooter["name"],
        "shooter_type": shooter["type"],
        "shooter_zone": shooter_zone.get("zone_name","Unknown"),
        "target_id"   : target_id,
        "target_name" : target["name"],
        "target_type" : target["type"],
        "target_zone" : target_zone.get("zone_name","Unknown"),
        "distance_m"  : dist,
        "timestamp"   : ts
    }

    # ===== FIRE DECISION RULES =====

    # Rule 1: Indian Soldier → NEVER fire
    if target["type"] == "INDIAN_SOLDIER":
        result.update({
            "action" : "FIRE_BLOCKED",
            "status" : "FRIENDLY_FIRE_PREVENTED",
            "message": "TARGET IS INDIAN SOLDIER — FIRE BLOCKED!",
            "color"  : "RED_ALERT"
        })

    # Rule 2: Border Civilian → NEVER fire
    elif target["type"] == "BORDER_CIVILIAN":
        result.update({
            "action" : "FIRE_BLOCKED",
            "status" : "CIVILIAN_PROTECTED",
            "message": f"TARGET IS CIVILIAN ({target['name']}) "
                       f"from {target.get('village','border area')} "
                       f"— FIRE BLOCKED!",
            "color"  : "ORANGE_ALERT"
        })

    # Rule 3: Terrorist → Confirm and fire
    elif target["type"] == "TERRORIST":
        result.update({
            "action"  : "FIRE_APPROVED",
            "status"  : "TERRORIST_CONFIRMED",
            "message" : f"TERRORIST CONFIRMED — Group: "
                        f"{target.get('group','Unknown')} "
                        f"— FIRE APPROVED!",
            "threat"  : target.get("threat","HIGH"),
            "color"   : "GREEN_APPROVED"
        })

    # Rule 4: Enemy Soldier → Fire approved
    elif target["type"] == "ENEMY_SOLDIER":
        result.update({
            "action"  : "FIRE_APPROVED",
            "status"  : "ENEMY_CONFIRMED",
            "message" : f"ENEMY SOLDIER ({target.get('country','Unknown')}) "
                        f"CONFIRMED — FIRE APPROVED!",
            "color"   : "GREEN_APPROVED"
        })

    else:
        result.update({
            "action" : "HOLD_FIRE",
            "status" : "UNKNOWN_TARGET",
            "message": "UNKNOWN TARGET — HOLD FIRE for verification!",
            "color"  : "YELLOW_CAUTION"
        })

    fire_log.append(result)
    return result

# ==================================================
# STEP 4 - Show regiment zones
# ==================================================

def show_zones():
    print("\n" + "="*65)
    print("  BATTLE SHIELD AI — Regiment Zone Map")
    print("="*65)
    for zid, z in REGIMENT_ZONES.items():
        threat_color = (
            "CRITICAL" if z["threat_level"]=="CRITICAL"
            else "HIGH" if z["threat_level"]=="HIGH"
            else "MEDIUM" if z["threat_level"]=="MEDIUM"
            else "LOW"
        )
        print(f"\n  Zone     : {z['zone_name']}")
        print(f"  Regiment : {z['regiment']}")
        print(f"  Commander: {z['commander']}")
        print(f"  Threat   : {threat_color}")
        print("-"*65)

# ==================================================
# STEP 5 - Show all persons by type
# ==================================================

def show_all_persons():
    print("\n" + "="*65)
    print("  BATTLE SHIELD AI — Complete Personnel Database")
    print("="*65)

    # Indian Soldiers
    indians = {k:v for k,v in ALL_PERSONS.items()
               if v["type"]=="INDIAN_SOLDIER"}
    print(f"\n  INDIAN SOLDIERS ({len(indians)}):")
    print(f"  {'ID':15} {'Rank':12} {'Name':22} {'Zone'}")
    print("-"*65)
    for sid, s in indians.items():
        zone = REGIMENT_ZONES.get(s["zone"],{})
        print(f"  {sid:15} {s['rank']:12} "
              f"{s['name']:22} "
              f"{zone.get('zone_name',s['zone'])[:20]}")

    # Border Civilians
    civs = {k:v for k,v in ALL_PERSONS.items()
            if v["type"]=="BORDER_CIVILIAN"}
    print(f"\n  BORDER CIVILIANS ({len(civs)}) — PROTECTED:")
    print(f"  {'ID':12} {'Name':22} {'Village'}")
    print("-"*65)
    for sid, s in civs.items():
        print(f"  {sid:12} {s['name']:22} "
              f"{s.get('village','Unknown')}")

    # Terrorists
    trrs = {k:v for k,v in ALL_PERSONS.items()
            if v["type"]=="TERRORIST"}
    print(f"\n  TERRORISTS IDENTIFIED ({len(trrs)}) — WANTED:")
    print(f"  {'ID':12} {'Name':25} {'Group':30} {'Threat'}")
    print("-"*65)
    for sid, s in trrs.items():
        print(f"  {sid:12} {s['name']:25} "
              f"{s.get('group','Unknown'):30} "
              f"{s.get('threat','HIGH')}")

    # Enemy Soldiers
    enemies = {k:v for k,v in ALL_PERSONS.items()
               if v["type"]=="ENEMY_SOLDIER"}
    print(f"\n  ENEMY SOLDIERS ({len(enemies)}) — DETECTED:")
    print(f"  {'ID':15} {'Country':15} {'Uniform'}")
    print("-"*65)
    for sid, s in enemies.items():
        print(f"  {sid:15} {s.get('country','Unknown'):15} "
              f"{s.get('uniform','Unknown')}")
    print("="*65)

# ==================================================
# STEP 6 - Proximity check by zone
# ==================================================

def zone_proximity_check():
    print("\n" + "="*65)
    print("  ZONE-WISE PROXIMITY ALERT")
    print("="*65)

    for zid, zone in REGIMENT_ZONES.items():
        # Find all persons in this zone
        zone_persons = {
            k:v for k,v in ALL_PERSONS.items()
            if v.get("zone") == zid
        }

        if not zone_persons:
            continue

        threats = {k:v for k,v in zone_persons.items()
                   if v["type"] in ["TERRORIST","ENEMY_SOLDIER"]}
        friendlies = {k:v for k,v in zone_persons.items()
                      if v["type"] in ["INDIAN_SOLDIER","BORDER_CIVILIAN"]}

        if not threats:
            continue

        print(f"\n  ZONE: {zone['zone_name']}")
        print(f"  Regiment: {zone['regiment']}")
        print(f"  Threat Level: {zone['threat_level']}")
        print(f"  Threats detected: {len(threats)}")
        print()

        for fid, friend in friendlies.items():
            for tid, threat in threats.items():
                dist = distance(
                    friend["lat"],friend["lon"],
                    threat["lat"],threat["lon"]
                )
                if dist <= 1000:
                    level = ("CRITICAL" if dist < 200
                             else "HIGH" if dist < 500
                             else "MEDIUM")
                    ftype = (friend["type"]
                             .replace("_"," "))
                    print(f"  ALERT: {level}")
                    print(f"  {ftype}: {friend['name']}"
                          f" ({fid})")
                    print(f"  Threat : {threat['name']}"
                          f" ({tid})")
                    print(f"  Distance: {dist}m")
                    print()

# ==================================================
# STEP 7 - Camera ID scan
# ==================================================

def camera_scan():
    print("\n  Camera starting...")
    print("  Show ID card to camera | Q = Quit\n")

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("  Camera not found!")
        return

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame   = cv2.flip(frame,1)
        h, w, _ = frame.shape
        cx, cy  = w//2, h//2

        # Header
        cv2.rectangle(frame,(0,0),(w,65),(12,12,12),-1)
        cv2.putText(frame,
            "BATTLE SHIELD AI — Soldier ID Scanner",
            (15,38),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65,(100,200,255),2)

        # Scan box
        cv2.rectangle(frame,
            (cx-170,cy-90),(cx+170,cy+90),
            (0,220,100),2)
        cv2.putText(frame,"SHOW ID CARD HERE",
            (cx-95,cy-100),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,(0,220,100),1)

        # ID reference panel
        panel_x = w-230
        cv2.rectangle(frame,
            (panel_x-5,70),(w-5,h-10),
            (18,18,18),-1)

        cv2.putText(frame,"INDIAN SOLDIERS:",
            (panel_x,90),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.38,(0,200,80),1)
        for i,sid in enumerate(list(
                INDIAN_SOLDIERS_IDS())[:6]):
            cv2.putText(frame,sid,
                (panel_x, 108+i*18),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.33,(0,160,60),1)

        cv2.putText(frame,"CIVILIANS:",
            (panel_x,220),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.38,(200,150,0),1)
        for i,sid in enumerate(list(
                CIVILIAN_IDS())[:4]):
            cv2.putText(frame,sid,
                (panel_x,238+i*18),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.33,(160,120,0),1)

        cv2.putText(frame,"TERRORISTS:",
            (panel_x,315),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.38,(0,0,200),1)
        for i,sid in enumerate(list(
                TERRORIST_IDS())[:3]):
            cv2.putText(frame,sid,
                (panel_x,333+i*18),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.33,(0,0,160),1)

        cv2.putText(frame,"ENEMIES:",
            (panel_x,390),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.38,(0,0,180),1)
        for i,sid in enumerate(list(
                ENEMY_IDS())[:3]):
            cv2.putText(frame,sid,
                (panel_x,408+i*18),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.33,(0,0,140),1)

        cv2.putText(frame,
            "Q=Quit | Use menu option 1 for IFF check",
            (10,h-10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.35,(40,40,40),1)

        cv2.imshow(
            "BATTLE SHIELD AI - ID Scanner",frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

# Helper functions
def INDIAN_SOLDIERS_IDS():
    return [k for k,v in ALL_PERSONS.items()
            if v["type"]=="INDIAN_SOLDIER"]

def CIVILIAN_IDS():
    return [k for k,v in ALL_PERSONS.items()
            if v["type"]=="BORDER_CIVILIAN"]

def TERRORIST_IDS():
    return [k for k,v in ALL_PERSONS.items()
            if v["type"]=="TERRORIST"]

def ENEMY_IDS():
    return [k for k,v in ALL_PERSONS.items()
            if v["type"]=="ENEMY_SOLDIER"]

# ==================================================
# STEP 8 - Show fire log
# ==================================================

def show_fire_log():
    if not fire_log:
        print("\n  No fire events recorded yet.")
        return
    print("\n" + "="*65)
    print("  FIRE EVENT LOG")
    print("="*65)
    for i,log in enumerate(fire_log,1):
        print(f"\n  [{i}] {log['timestamp']}")
        print(f"  Shooter : {log.get('shooter_name','N/A')}"
              f" ({log.get('shooter_type','N/A')})")
        print(f"  Target  : {log.get('target_name','N/A')}"
              f" ({log.get('target_type','N/A')})")
        print(f"  Zone    : {log.get('target_zone','N/A')}")
        print(f"  Distance: {log.get('distance_m','N/A')} m")
        print(f"  Action  : {log['action']}")
        print(f"  Message : {log['message']}")
    print("="*65)

# ==================================================
# MAIN MENU
# ==================================================

def main():
    print("\n" + "*"*65)
    print("  BATTLE SHIELD AI — Module 5")
    print("  Friendly Fire Prevention + IFF System")
    print("  Regiment Zones + Civilian + Terrorist")
    print("*"*65)

    while True:
        print("\n  MENU:")
        print("  [1] IFF Fire Check — Enter IDs")
        print("  [2] Scan ID via Camera")
        print("  [3] Zone-wise Proximity Alert")
        print("  [4] Show Regiment Zones")
        print("  [5] Show All Personnel Database")
        print("  [6] Show Fire Event Log")
        print("  [7] Exit")

        choice = input("\n  Choice (1-7): ").strip()

        if choice == "1":
            show_all_persons()
            print()
            shooter = input(
                "  Shooter ID: ").strip().upper()
            target  = input(
                "  Target  ID: ").strip().upper()

            r = iff_fire_check(shooter, target)

            print("\n" + "="*65)
            if r["action"] == "FIRE_BLOCKED":
                print(f"  FIRE BLOCKED!")
            elif r["action"] == "FIRE_APPROVED":
                print(f"  FIRE APPROVED!")
            else:
                print(f"  HOLD FIRE!")
            print(f"  Message : {r['message']}")
            print(f"  Distance: {r.get('distance_m','N/A')} m")
            print(f"  Zone    : {r.get('target_zone','N/A')}")
            print(f"  Time    : {r['timestamp']}")
            print("="*65)

        elif choice == "2":
            camera_scan()
        elif choice == "3":
            zone_proximity_check()
        elif choice == "4":
            show_zones()
        elif choice == "5":
            show_all_persons()
        elif choice == "6":
            show_fire_log()
        elif choice == "7":
            print("\n  System offline. Stay safe!\n")
            break
        else:
            print("  Enter 1 to 7 only!")

main()