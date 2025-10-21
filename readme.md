# 🐼 PANDA (Pneumonia AI Diagnostic Assistant)

![Screenshot Aplikasi PANDA](screenshot_tampilan.jpg)

**PANDA** adalah aplikasi web *full-stack* yang berfungsi sebagai *proof-of-concept* alat bantu diagnostik untuk deteksi Pneumonia dari citra X-Ray dada. Aplikasi ini menyajikan perbandingan hasil dari dua model AI yang berbeda untuk memberikan wawasan yang lebih komprehensif.

> **Disclaimer:** Aplikasi ini ditujukan untuk portofolio dan **bukan** merupakan alat medis tersertifikasi. Prediksi tidak boleh digunakan untuk diagnosis medis tanpa konsultasi profesional.

## ✨ Fitur Utama

* **Upload Gambar Interaktif:** Unggah gambar X-Ray (JPG/PNG) dengan mudah.
* **Perbandingan Dua Model AI:** Dapatkan prediksi dari:
    * **MobileNetV2 ("Hati-hati"):** Model ringan (9MB), efisien, dan cenderung lebih presisi.
    * **ResNet50 ("Sensitif"):** Model besar (159MB), di-*fine-tuning* untuk sensitivitas (recall) maksimal, meminimalkan risiko kasus terlewat.
* **Tampilan Hasil Intuitif:** Hasil jelas ("NORMAL", "PNEUMONIA", "TIDAK PASTI") berdasarkan *threshold* kustom (Normal < 50%, Uncertain 50%-60%, Pneumonia > 60%).
* **Penjelasan Dinamis:** Skor kepercayaan dilengkapi penjelasan mudah dipahami, menunjukkan probabilitas mentah PNEUMONIA di balik keputusan model.
* **Desain Modern:** Antarmuka pengguna bersih dan responsif dengan efek *glassmorphism*.

## 🛠️ Teknologi yang Digunakan

* **Backend:** Python, FastAPI, Uvicorn, TensorFlow/Keras
* **Frontend:** React, TypeScript, Vite, Tailwind CSS (CDN), Axios
* **Riset Model AI:** [Lihat Repositori Penelitian Terpisah](https://github.com/billyaf/pneumonia-detection-research) <-- 

## 🚀 Menjalankan Secara Lokal

Pastikan Anda memiliki Node.js (v18+) dan Python (v3.9+) terinstal.

### 1. Backend Setup (FastAPI)

```bash
# Masuk ke direktori backend
cd backend

# Buat dan aktifkan lingkungan virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate # macOS/Linux

# Instal dependensi
pip install -r requirements.txt

# --- PENTING: Unduh Model ---
# 1. Buat folder baru bernama 'models' di dalam direktori 'backend' ini.
# 2. Kunjungi README repositori penelitian: [https://github.com/billyaf/pneumonia-detection-research](https://github.com/billyaf/pneumonia-detection-research) <-- GANTI JIKA PERLU
# 3. Unduh file 'mobilenetv2_model.h5' dan 'resnet50_finetuned_model.keras' dari link Google Drive yang tersedia di sana.
# 4. Tempatkan kedua file model yang sudah diunduh ke dalam folder 'backend/models/' yang baru Anda buat.
# -----------------------------

# Jalankan server
uvicorn app:app --reload --port 8000