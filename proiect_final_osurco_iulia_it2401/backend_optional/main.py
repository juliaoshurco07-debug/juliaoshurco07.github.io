# Backend OPȚIONAL (FastAPI + YOLOv8) pentru modul "Foto".
# Rulezi pe calculator:  pip install fastapi uvicorn ultralytics python-multipart pillow
#                        uvicorn main:app --host 0.0.0.0 --port 8000
# Apoi expui portul (ex. ngrok http 8000) și pui URL-ul în src/services/classifier.js (API_URL).
import io
from fastapi import FastAPI, File, UploadFile
from PIL import Image
from ultralytics import YOLO

app = FastAPI()
model = YOLO("best.pt")  # modelul tău antrenat pe deșeuri


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    img = Image.open(io.BytesIO(await file.read())).convert("RGB")
    result = model(img)[0]
    if len(result.boxes) == 0:
        return {"label": "unknown", "confidence": 0.0}
    best = max(result.boxes, key=lambda b: float(b.conf))
    return {"label": result.names[int(best.cls)], "confidence": float(best.conf)}
