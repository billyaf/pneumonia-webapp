import uvicorn
import numpy as np
import tensorflow as tf
from tensorflow import keras
from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
import io
from PIL import Image
from fastapi.middleware.cors import CORSMiddleware

# --- 1. SETUP APLIKASI & CORS ---
app = FastAPI(title="Pneumonia Detection API v6",
              description="API dengan threshold kustom (50%-60%)")
origins = ["*"]
app.add_middleware(
    CORSMiddleware, allow_origins=origins, allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"]
)

# --- 2. MEMUAT MODEL ---
try:
    print("Memuat model...")
    model_mobilenet = keras.models.load_model('mobilenetv2_model.h5', compile=False)
    model_resnet = keras.models.load_model('resnet50_finetuned_model.keras', compile=False)
    print("Semua model berhasil dimuat.")
except Exception as e:
    print(f"KRITIS: Error saat memuat model: {e}")
    model_mobilenet = None
    model_resnet = None
IMG_SIZE = (150, 150)

# --- 3. FUNGSI HELPER ---
def preprocess_image(image_bytes: bytes):
    try:
        img = Image.open(io.BytesIO(image_bytes))
        if img.mode != "RGB": img = img.convert("RGB")
        img = img.resize(IMG_SIZE)
        img_array = keras.utils.img_to_array(img)
        img_array = img_array / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        return img_array
    except Exception as e: return None

# --- 4. FORMAT OUTPUT ---
class PredictionResponse(BaseModel):
    model_used: str
    prediction: str 
    confidence_score: float
    raw_pneumonia_score: float
    status: str
    error_message: str = None

# --- 5. ENDPOINT PREDIKSI (LOGIKA THRESHOLD BARU) ---

# --- Threshold BARU (Berdasarkan masukan Anda) ---
LOW_THRESHOLD = 0.6   # Di bawah 50% -> NORMAL
HIGH_THRESHOLD = 0.6  # Di atas 60% -> PNEUMONIA
# Di antara 50%-60% -> UNCERTAIN

def get_prediction_logic(raw_score: float):
    """Fungsi terpusat untuk logika prediksi."""
    if raw_score > HIGH_THRESHOLD:
        prediction_label = "PNEUMONIA"
        confidence = raw_score
    elif raw_score < LOW_THRESHOLD:
        prediction_label = "NORMAL"
        confidence = 1.0 - raw_score
    else:
        prediction_label = "UNCERTAIN"
        confidence = max(raw_score, 1.0 - raw_score)
    return prediction_label, confidence

@app.post("/predict/mobilenetv2", response_model=PredictionResponse)
async def predict_mobilenet(file: UploadFile = File(...)):
    if not model_mobilenet: 
        return PredictionResponse(model_used="MobileNetV2", prediction="Error", confidence_score=0, raw_pneumonia_score=0, status="error", error_message="Model tidak termuat.")
    image_bytes = await file.read()
    img_array = preprocess_image(image_bytes)
    if img_array is None: 
        return PredictionResponse(model_used="MobileNetV2", prediction="Error", confidence_score=0, raw_pneumonia_score=0, status="error", error_message="Gagal memproses gambar.")

    raw_score = float(tf.sigmoid(model_mobilenet.predict(img_array, verbose=0))[0][0].numpy())
    prediction_label, confidence = get_prediction_logic(raw_score)
        
    return PredictionResponse(
        model_used="MobileNetV2",
        prediction=prediction_label,
        confidence_score=confidence,
        raw_pneumonia_score=raw_score, 
        status="success"
    )

@app.post("/predict/resnet50", response_model=PredictionResponse)
async def predict_resnet(file: UploadFile = File(...)):
    if not model_resnet: 
        return PredictionResponse(model_used="ResNet50-FT", prediction="Error", confidence_score=0, raw_pneumonia_score=0, status="error", error_message="Model tidak termuat.")
    image_bytes = await file.read()
    input_layer_name = model_resnet.inputs[0].name
    input_dict = {input_layer_name: preprocess_image(image_bytes)}
    if input_dict[input_layer_name] is None: 
        return PredictionResponse(model_used="ResNet50-FT", prediction="Error", confidence_score=0, raw_pneumonia_score=0, status="error", error_message="Gagal memproses gambar.")

    raw_score = float(tf.sigmoid(model_resnet.predict(input_dict, verbose=0))[0][0].numpy())
    prediction_label, confidence = get_prediction_logic(raw_score)

    return PredictionResponse(
        model_used="ResNet50-FT",
        prediction=prediction_label,
        confidence_score=confidence,
        raw_pneumonia_score=raw_score,
        status="success"
    )

@app.get("/", include_in_schema=False)
async def root():
    return {"message": "Server API Pneumonia (v6 - Threshold 50-60) berjalan."}
