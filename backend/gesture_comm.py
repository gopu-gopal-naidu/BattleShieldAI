# ==================================================
# BATTLE SHIELD AI - Module 2
# Real-Time Hand Gesture Recognition via Camera
# ==================================================

import cv2
import mediapipe as mp
import datetime

mp_hands = mp.solutions.hands
mp_draw  = mp.solutions.drawing_utils

# ==================================================
# STEP 1 - Check which fingers are raised
# ==================================================
def fingers_up(landmarks):
    fingers = []

    # Thumb - check left/right position
    if landmarks[4].x < landmarks[3].x:
        fingers.append(1)
    else:
        fingers.append(0)

    # Index, Middle, Ring, Pinky fingers
    tip_ids  = [8, 12, 16, 20]
    base_ids = [6, 10, 14, 18]

    for tip, base in zip(tip_ids, base_ids):
        if landmarks[tip].y < landmarks[base].y:
            fingers.append(1)  # finger is UP
        else:
            fingers.append(0)  # finger is DOWN

    return fingers  # [thumb, index, middle, ring, pinky]

# ==================================================
# STEP 2 - Identify the gesture from finger pattern
# ==================================================
def detect_gesture(fingers):
    t, i, m, r, p = fingers

    if   [t,i,m,r,p] == [0,1,1,1,1]:
        return "MOVE",     "Move forward"
    elif [t,i,m,r,p] == [1,1,1,1,1]:
        return "HOLD",     "Stop - Do not move"
    elif [t,i,m,r,p] == [0,1,1,0,0]:
        return "ENTER",    "Enter the area"
    elif [t,i,m,r,p] == [0,0,0,0,0]:
        return "ATTACK",   "Attack now"
    elif [t,i,m,r,p] == [0,1,0,0,0]:
        return "DANGER",   "Danger - Enemy nearby!"
    elif [t,i,m,r,p] == [1,0,0,0,1]:
        return "SAVE ME",  "Need help - Emergency!"
    elif [t,i,m,r,p] == [0,1,1,0,1]:
        return "TEAMMATE", "Protect your teammate"
    elif [t,i,m,r,p] == [1,0,0,0,0]:
        return "EXIT",     "Fall back - Retreat"
    else:
        return None, None

# ==================================================
# STEP 3 - Draw info box on screen
# ==================================================
def draw_info_box(frame, gesture, meaning, w):
    cv2.rectangle(frame, (0, 0), (w, 90), (15, 15, 15), -1)

    if gesture:
        cv2.putText(frame, gesture,
            (20, 45),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.3, (0, 255, 120), 3)
        cv2.putText(frame, meaning,
            (20, 75),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65, (200, 200, 200), 2)
    else:
        cv2.putText(frame, "Show your hand signal...",
            (20, 50),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8, (130, 130, 130), 2)

# ==================================================
# STEP 4 - Draw gesture guide on right side
# ==================================================
def draw_guide(frame, w):
    guide = [
        "MOVE     = 4 fingers up",
        "HOLD     = all 5 fingers up",
        "ENTER    = index + middle up",
        "ATTACK   = closed fist",
        "DANGER   = only index finger",
        "SAVE ME  = thumb + pinky only",
        "TEAMMATE = index+middle+pinky",
        "EXIT     = only thumb up",
    ]
    cv2.rectangle(frame, (w-290, 95), (w-5, 285), (20,20,20), -1)
    cv2.putText(frame, "SIGNAL GUIDE",
        (w-280, 115),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.5, (100, 220, 255), 1)

    for idx, line in enumerate(guide):
        cv2.putText(frame, line,
            (w-280, 138 + idx * 19),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.38, (180, 220, 180), 1)

# ==================================================
# STEP 5 - Main camera loop
# ==================================================
def run():
    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("ERROR: Camera not found!")
        print("Please check if your laptop camera is working.")
        return

    last_gesture = None
    signal_log   = []

    print("="*55)
    print("  BATTLE SHIELD AI - Hand Gesture System ACTIVE")
    print("="*55)
    print("  Show hand signals in front of camera")
    print("  Press Q to quit")
    print("="*55)

    with mp_hands.Hands(
        max_num_hands       = 1,
        min_detection_confidence = 0.75,
        min_tracking_confidence  = 0.75
    ) as hands:

        while True:
            ret, frame = cap.read()
            if not ret:
                print("ERROR: Cannot read camera frame.")
                break

            # Mirror the frame
            frame = cv2.flip(frame, 1)
            h, w, _ = frame.shape

            # Convert to RGB for MediaPipe
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results   = hands.process(rgb_frame)

            gesture = None
            meaning = None

            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:

                    # Draw hand skeleton
                    mp_draw.draw_landmarks(
                        frame,
                        hand_landmarks,
                        mp_hands.HAND_CONNECTIONS,
                        mp_draw.DrawingSpec(color=(0,200,100), thickness=2, circle_radius=4),
                        mp_draw.DrawingSpec(color=(0,255,180), thickness=2)
                    )

                    # Detect gesture
                    lm = hand_landmarks.landmark
                    fingers = fingers_up(lm)
                    gesture, meaning = detect_gesture(fingers)

                    # Log new gestures
                    if gesture and gesture != last_gesture:
                        timestamp = datetime.datetime.now().strftime("%H:%M:%S")
                        signal_log.append({
                            "time"   : timestamp,
                            "gesture": gesture,
                            "meaning": meaning
                        })
                        print(f"  [{timestamp}]  {gesture:10}  —  {meaning}")
                        last_gesture = gesture

                    # Show finger status for debugging
                    finger_names = ["T","I","M","R","P"]
                    for idx, (name, val) in enumerate(zip(finger_names, fingers)):
                        color = (0,255,120) if val else (80,80,80)
                        cv2.putText(frame, name,
                            (20 + idx*30, h - 20),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.6, color, 2)

            # Draw UI elements
            draw_info_box(frame, gesture, meaning, w)
            draw_guide(frame, w)

            # Show frame count / status
            cv2.putText(frame, "BATTLE SHIELD AI",
                (20, h - 45),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5, (60, 60, 60), 1)

            cv2.imshow("BATTLE SHIELD AI - Hand Signal System", frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

    cap.release()
    cv2.destroyAllWindows()

    # Print full session log
    print("\n" + "="*55)
    print("  SESSION LOG - All detected signals:")
    print("="*55)
    if signal_log:
        for entry in signal_log:
            print(f"  {entry['time']}  |  {entry['gesture']:10}  —  {entry['meaning']}")
    else:
        print("  No signals were detected in this session.")
    print("="*55)

# ==================================================
# RUN THE PROGRAM
# ==================================================
run()