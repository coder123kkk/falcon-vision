import os
import cv2
import glob
import shutil
from ultralytics import YOLO

# === CONFIGURATION ===
MODEL_PATH = "my_model.pt"

# === ASK USER FOR IMAGE NAME ===
SOURCE_IMAGE = input("📸 Enter the filename of the image to run YOLO on (with extension, e.g. '000000002.png'): ").strip()

# === CHECK IF FILE EXISTS ===
if not os.path.isfile(SOURCE_IMAGE):
    print(f"❌ File '{SOURCE_IMAGE}' not found in this directory.")
    exit()

# === CLEAN OLD PREDICTION FOLDER ===
PREDICT_DIR = "runs/detect/predict"
if os.path.exists(PREDICT_DIR):
    shutil.rmtree(PREDICT_DIR)
    print(f"🧹 Deleted previous {PREDICT_DIR}")

# === LOAD MODEL AND RUN PREDICTION ===
print("📦 Loading model...")
model = YOLO(MODEL_PATH)

print(f"🔍 Running prediction on '{SOURCE_IMAGE}'...")
results = model.predict(source=SOURCE_IMAGE, save=True)

# === FETCH THE SAVED IMAGE PATH ===
save_dir = results[0].save_dir
print(f"📂 Predictions saved in: {save_dir}")

# === FIND FIRST SAVED IMAGE (YOLO may convert PNG to JPG) ===
result_images = glob.glob(os.path.join(save_dir, "*.jpg")) + glob.glob(os.path.join(save_dir, "*.png"))
if not result_images:
    print("❌ No result image found in predict folder.")
    exit()

image_path = result_images[0]
print(f"🖼️ Displaying result: {image_path}")

# === DISPLAY IMAGE USING OPENCV ===
img = cv2.imread(image_path)
if img is None:
    print("❌ Failed to load the result image.")
    exit()

cv2.imshow("YOLO Prediction", img)
cv2.waitKey(0)
cv2.destroyAllWindows()
