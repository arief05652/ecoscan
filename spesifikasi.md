# Spesifikasi Model AI — EcoScan

## 1. Informasi Model

| Atribut | Nilai |
|---------|-------|
| **Arsitektur** | YOLOv8n (Nano) |
| **Format** | TensorFlow.js Graph Model (`model.json`) |
| **Input size** | 640 × 640 × 3 (RGB) |
| **Output shape** | `[1, N, 6]` atau `[1, 6, N]` — tergantung export |
| **Jumlah kelas** | 8 jenis sampah |
| **Framework training** | Ultralytics YOLOv8 → export ke TFJS |

### 8 Kelas Deteksi

| Index | Class ID | Nama | Contoh |
|-------|----------|------|--------|
| 0 | `cloth_recycle` | Kain / Pakaian | Baju, celana, kain perca |
| 1 | `glass_recycle` | Kaca / Beling | Botol kaca, toples, pecahan kaca |
| 2 | `hazardous_recycle` | B3 (Berbahaya) | Baterai, lampu neon, pestisida |
| 3 | `incinerable` | Sampah Bakar | Popok, styrofoam kotor, tissue |
| 4 | `metal_recycle` | Logam / Kaleng | Kaleng aluminium, besi, kawat |
| 5 | `organic` | Organik / Sisa Dapur | Sisa sayur, kulit buah, daun |
| 6 | `paper_recycle` | Kertas / Kardus | HVS, kardus, majalah, koran |
| 7 | `plastic_recycle` | Plastik | Botol PET, kemasan, tas kresek |

---

## 2. Alur Pemrosesan Gambar (Pipeline Lengkap)

```
┌──────────┐    ┌──────────────┐    ┌──────────┐    ┌────────────────┐
│  INPUT   │ → │ PREPROCESS  │ → │ INFERENSI│ → │ POSTPROCESS   │ → HASIL
│ (foto)   │    │ (letterbox) │    │ (YOLO)   │    │ (filter + NMS) │
└──────────┘    └──────────────┘    └──────────┘    └────────────────┘
```

### Tahap 1: Preprocessing (Image Preparation)

File: `detector.js` — fungsi `preprocessImage()`

**Tujuan**: Mengubah gambar asli (ukuran berapa pun) menjadi tensor 640×640 yang siap dimasukkan ke model.

**Langkah-langkah:**

```
1. Tentukan target size → 640×640 pixel
2. Hitung skala → agar gambar pas di dalam 640×640
   scale = min(640 / lebar_gambar, 640 / tinggi_gambar)
3. Hitung dimensi baru → lebar * scale, tinggi * scale
4. Hitung padding (letterbox) → ratakan tengah
   padX = (640 - lebar_baru) / 2
   padY = (640 - tinggi_baru) / 2
5. Buat canvas 640×640, isi abu-abu (#727272)
6. Gambar foto di tengah canvas (dengan padding)
7. Konversi canvas ke tensor:
   - fromPixels() → [640, 640, 3]
   - toFloat() → ubah ke float32
   - div(255.0) → normalisasi [0.0 - 1.0]
   - expandDims(0) → [1, 640, 640, 3] (batch dimension)
```

**Ilustrasi letterbox:**
```
┌─────────────────────────┐
│        640 px           │
│  ┌───────────────────┐  │ ← padding abu-abu
│  │                   │  │
│  │   GAMBAR ASLI     │  │
│  │   (diskala)       │  │
│  │                   │  │
│  └───────────────────┘  │
│       640 px            │
└─────────────────────────┘
```

**Mengapa letterbox penting:**
- YOLO hanya menerima input persegi 640×640
- Letterbox mempertahankan aspek rasio asli foto
- Tanpa letterbox, gambar akan gepeng/stretched dan akurasi turun drastis

---

### Tahap 2: Inferensi (Prediksi)

File: `detector.js` — fungsi `detect()` → `model.executeAsync(tensor)`

**Proses:**
1. Tensor `[1, 640, 640, 3]` dimasukkan ke model
2. Model memproses melalui backbone YOLOv8n → feature extraction → detection head
3. Output: tensor dengan shape `[1, N, 6]` atau `[1, 6, N]`

**Struktur output per deteksi (format `[x1, y1, x2, y2, confidence, class_id]`):**

| Index | Field | Deskripsi |
|-------|-------|-----------|
| 0 | `x1` | Pojok kiri atas X (0-640, ruang padded) |
| 1 | `y1` | Pojok kiri atas Y (0-640, ruang padded) |
| 2 | `x2` | Pojok kanan bawah X (0-640, ruang padded) |
| 3 | `y2` | Pojok kanan bawah Y (0-640, ruang padded) |
| 4 | `confidence` | Skor keyakinan (0.0 - 1.0) |
| 5 | `class_id` | Index kelas (0-7, integer) |

Model YOLOv8n menghasilkan hingga **300 deteksi** (N = 300) per gambar, tapi sebagian besar adalah *false positive* dengan confidence rendah.

---

### Tahap 3: Postprocessing (Filter & Konversi)

File: `detector.js` — fungsi `postprocessOutput()`

#### 3a. Normalisasi Shape Output

Model bisa menghasilkan berbagai format shape. Kode menangani semua kemungkinan:

```
[1, N, 6]  → langsung baca sebagai [N, 6]
[1, 6, N]  → transpose dulu jadi [N, 6]
[N, 6]     → langsung baca
[?, ?]     → reshape paksa ke [-1, 6]
```

#### 3b. Filter Confidence Threshold

Setiap deteksi dicek:

```javascript
if (confidence < CONFIDENCE_THRESHOLD) continue;   // skip
if (classId < 0 || classId >= 8) continue;          // skip
```

| Threshold | Nilai | Efek |
|-----------|-------|------|
| `CONFIDENCE_THRESHOLD` | **0.45** (45%) | Deteksi di bawah 45% dianggap tidak valid |

Jika confidence di bawah 45%, deteksi **dibuang**. Nilai ini dipilih sebagai keseimbangan antara *precision* (ketepatan) dan *recall* (jumlah deteksi).

#### 3c. Konversi Koordinat (Padded Space → Original Space)

Koordinat dari model masih dalam ruang padded 640×640. Harus dikonversi ke koordinat asli foto:

```
origX1 = (x1 - padX) / scale
origY1 = (y1 - padY) / scale
origX2 = (x2 - padX) / scale
origY2 = (y2 - padY) / scale
```

**Ilustrasi:**
```
Koordinat model (640×640)          Koordinat asli foto
┌──────────────────┐              ┌──────────────────┐
│                  │              │                  │
│  ┌────┐          │   ──────→   │┌────┐            │
│  │box │          │   scale     ││box │            │
│  └────┘          │   - pad     │└────┘            │
│                  │              │                  │
└──────────────────┘              └──────────────────┘
```

#### 3d. Clamping (Aman di Dalam Foto)

Untuk mencegah bounding box keluar dari area foto:

```javascript
clampX1 = max(0, min(originalWidth, origX1))
clampY1 = max(0, min(originalHeight, origY1))
clampX2 = max(0, min(originalWidth, origX2))
clampY2 = max(0, min(originalHeight, origY2))
```

Ini memastikan **tidak ada bounding box yang keluar dari dimensi foto asli**.

#### 3e. Non-Maximum Suppression (NMS)

File: `detector.js` — fungsi `nonMaxSuppression()`

**Masalah**: YOLO sering menghasilkan banyak bounding box yang hampir sama untuk satu objek.

**Solusi NMS**: Hanya menyisakan 1 box terbaik per objek.

**Algoritma NMS:**

```
1. Urutkan semua deteksi dari confidence tertinggi ke terendah
2. Ambil box dengan confidence tertinggi → MASUKKAN ke hasil
3. Untuk box lain yang KELASNYA SAMA:
   a. Hitung IoU (Intersection over Union) dengan box terbaik
   b. Jika IoU > threshold (50%) → HAPUS box tersebut (dianggap objek sama)
4. Ulangi langkah 2-3 sampai tidak ada box tersisa
```

**Parameter NMS:**

| Parameter | Nilai | Arti |
|-----------|-------|------|
| `NMS_IOU_THRESHOLD` | **0.5** (50%) | Dua box dianggap objek sama jika overlap > 50% |

**Visualisasi IoU:**
```
IoU = Area Irisan / Area Gabungan

┌────┐
│ ┌──┼──┐    IoU = area ▒ / (area A + area B - area ▒)
│ │▒▒│  │
└─┼──┘  │    Semakin tinggi IoU, semakin tumpang tindih
  └─────┘
```

**Kelas dibedakan dalam NMS.** NMS hanya membandingkan box dalam kelas yang sama. Box plastik tidak akan dihapus oleh box kaca meskipun tumpang tindih.

---

### Tahap 4: Visualisasi Bounding Box

File: `detector.js` — fungsi `drawDetections()`

**Proses menggambar:**

```
1. Bersihkan canvas
2. Hitung skala display: scaleX = lebar_canvas / lebar_asli
3. Untuk setiap deteksi:
   a. Hitung posisi pixel di canvas: x = x1 * scaleX
   b. Pilih warna berdasarkan classId (8 warna berbeda)
   c. Gambar persegi panjang (strokeRect)
   d. Hitung posisi label:
      - Default: di atas box (y - textH)
      - Jika di atas keluar canvas → di dalam box (y)
      - Jika di kanan keluar canvas → geser ke kiri
   e. Gambar background label
   f. Tulis teks label
```

**Pencegahan label keluar canvas:**
```javascript
// Jika label di atas box keluar canvas, taruh di dalam box
if (labelY < 0) labelY = y;
// Jika label melebihi batas bawah, taruh di atas
if (labelY + textH > displayH) labelY = y - textH;
// Jika label melebihi batas kanan, geser ke kiri
if (labelX + textW > displayW) labelX = displayW - textW;
```

---

## 3. Aturan Keputusan Final

Setelah semua proses selesai, berikut aturan menentukan hasil yang ditampilkan ke user:

### Urutan Prioritas

```
                            ┌──────────────────┐
                            │  Hasil Deteksi    │
                            └────────┬─────────┘
                                     │
                          ┌──────────▼──────────┐
                          │ Ada deteksi?        │
                          │ (setelah NMS)       │
                          └──────┬──────┬───────┘
                             YA   │    │   TIDAK
                    ┌──────────────┘    └──────────────┐
                    ▼                                  ▼
          ┌──────────────────┐              ┌──────────────────┐
          │ Ambil confidence │              │ Tampilkan pesan  │
          │ tertinggi        │              │ "Tidak ada       │
          │                   │              │  sampah          │
          │ Tampilkan hasil  │              │  terdeteksi"     │
          │ + bounding box   │              │                   │
          └──────────────────┘              └──────────────────┘
```

### Aturan Detail

| Kondisi | Keputusan |
|---------|-----------|
| Tidak ada deteksi (setelah filter confidence + NMS) | Tampilkan layar "Tidak Terdeteksi", user disarankan foto ulang |
| 1 deteksi | Tampilkan hasil kelas tersebut dengan bounding box |
| ≥ 2 deteksi (kelas berbeda) | Tampilkan hasil kelas dengan confidence tertinggi + kartu multi-detect untuk kelas lainnya |
| ≥ 2 deteksi (kelas sama) | NMS sudah menyaring, hanya 1 box per kelas yang tersisa |

### Contoh Skenario

**Skenario 1:** Foto botol plastik
```
Deteksi mentah: 15 box
Setelah filter confidence (45%): 8 box
Setelah NMS: 1 box (plastik, confidence 87%)
Hasil: ✅ Menampilkan "Plastik" dengan bounding box rapi
```

**Skenario 2:** Foto campuran botol kaca dan koran
```
Deteksi mentah: 23 box (kaca + kertas)
Setelah filter + NMS: 2 box (kaca 82%, kertas 71%)
Hasil: ✅ Menampilkan "Kaca" (confidence tertinggi) + kartu "Kertas"
```

**Skenario 3:** Foto pemandangan (tidak ada sampah)
```
Deteksi mentah: 12 box (semua confidence < 45%)
Setelah filter: 0 deteksi
Hasil: ❌ "Tidak Terdeteksi" → saran foto ulang
```

---

## 4. Parameter & Tuning

### Threshold yang Dapat Disesuaikan

| Parameter | File | Baris | Nilai Saat Ini | Fungsi |
|-----------|------|-------|----------------|--------|
| `CONFIDENCE_THRESHOLD` | `detector.js` | 14 | **0.45** | Semakin tinggi → lebih sedikit false positive, tapi bisa kehilangan objek |
| `NMS_IOU_THRESHOLD` | `detector.js` | 15 | **0.5** | Semakin rendah → lebih banyak box dihapus (lebih ketat) |

### Panduan Penyetelan

| Kondisi | Confidence Threshold | IOU Threshold |
|---------|---------------------|---------------|
| Banyak false positive | Naikkan ke 0.5 - 0.6 | 0.5 (tetap) |
| Banyak objek kelewat | Turunkan ke 0.3 - 0.4 | 0.5 - 0.6 |
| Banyak box bertumpuk | 0.45 (tetap) | Turunkan ke 0.3 - 0.4 |

---

## 5. Keterbatasan Model

| Keterbatasan | Penjelasan |
|-------------|------------|
| **Ukuran model Nano** | YOLOv8n (~3.2M parameter) adalah varian paling kecil, akurasi lebih rendah dari versi Small/Medium/Large |
| **Resolusi tetap 640×640** | Objek yang sangat kecil bisa tidak terdeteksi |
| **8 kelas spesifik** | Hanya mendeteksi 8 jenis sampah yang sudah dilatih. Sampah di luar kategori tidak akan dikenali |
| **Pencahayaan** | Kinerja menurun di kondisi gelap, silau, atau foto blur |
| **Sudut pandang** | Akurasi terbaik saat objek terlihat jelas dari atas/depan |
| **Background complex** | Background ramai bisa memicu false positive |

---

## 6. Glossary

| Istilah | Arti |
|---------|------|
| **Letterbox** | Teknik mempertahankan aspek rasio dengan menambahkan padding abu-abu |
| **Tensor** | Struktur data multidimensi (seperti array/matriks) yang digunakan AI |
| **Confidence** | Skor 0-1 yang menunjukkan seberapa yakin model terhadap deteksinya |
| **IoU** | Intersection over Union — ukuran seberapa besar dua box saling tumpang tindih |
| **NMS** | Non-Maximum Suppression — teknik menghapus box duplikat yang tumpang tindih |
| **False Positive** | Model mendeteksi sesuatu yang sebenarnya tidak ada |
| **False Negative** | Model gagal mendeteksi objek yang seharusnya terdeteksi |
| **Precision** | Proporsi deteksi yang benar dari seluruh deteksi yang dihasilkan |
| **Recall** | Proporsi objek yang berhasil terdeteksi dari seluruh objek yang ada |
| **mAP** | Mean Average Precision — metrik standar akurasi deteksi objek |
| **Batch dimension** | Dimensi pertama tensor [1, H, W, C] yang menunjukkan jumlah gambar (1) |
| **Normalisasi** | Mengubah nilai pixel dari 0-255 menjadi 0.0-1.0 |
