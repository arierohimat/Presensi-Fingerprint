# 🖐️ Enrollment System - Panduan Lengkap

## 📖 Overview

Sistem enrollment fingerprint menggunakan **HTTP-based approach** yang simple dan stabil. Admin memulai enrollment dari web dashboard, ESP32 mengeksekusi scan fingerprint (3x untuk akurasi), dan server menyimpan data.

---

## 🔄 Alur Enrollment (Step by Step)

### **1. Admin: Buat Data Siswa**
```
Dashboard → Siswa → Tambah Siswa
- Isi: Nama, NIS, Kelas, dll
- Fingerprint ID: Biarkan kosong (auto-generated)
- Klik "Simpan"
```

### **2. Admin: Mulai Enrollment**
```
Halaman Siswa → Pilih siswa → Klik "Enroll Fingerprint"
- Server generate Enrollment Code (6 digit)
- Code ditampilkan di modal
- Session valid: 30 menit
```

### **3. ESP32: Deteksi Enrollment**
```
- Tekan tombol di ESP32 (D0)
- ESP32 polling ke: GET /api/fingerprint/pending
- Jika ada enrollment, tampilkan info siswa di LCD
- Otomatis mulai scan
```

### **4. ESP32: Scan Fingerprint (3x)**
```
Scan 1/3:
- LCD: "Place Finger"
- User tempelkan jari
- LCD: "Scan 1 OK"
- Buzzer: Beep

Scan 2/3:
- LCD: "Remove Finger" → tunggu
- LCD: "Place Again"
- User tempelkan jari lagi (jari yang sama)
- LCD: "Scan 2 OK"
- Buzzer: Beep

Scan 3/3:
- LCD: "Remove Finger" → tunggu
- LCD: "Last Scan"
- User tempelkan jari terakhir kali
- LCD: "Scan 3 OK"
- Buzzer: Beep
```

### **5. ESP32: Create & Store Model**
```
- LCD: "Creating..."
- Sensor buat fingerprint template
- Store di memori sensor (ID: auto-increment)
- LCD: "Stored!"
- Buzzer: Beep Success
```

### **6. ESP32: Kirim ke Server**
```
POST /api/fingerprint/complete
Body: {
  "enrollment_code": "123456",
  "fingerprint_template": 1,
  "confidence": 95
}

Response: {
  "success": true,
  "data": {
    "fingerprint_id": "FP0001",
    "nama": "Ahmad Fauzi"
  }
}

LCD: "SUCCESS!"
LCD: "FP0001"
```

### **7. Admin: Verifikasi**
```
- Refresh halaman Siswa
- Siswa sudah punya Fingerprint ID
- Badge: "FP0001"
- Status: Active
```

---

## 🔌 API Endpoints

### **1. Start Enrollment (Admin)**
```http
POST /api/fingerprint/start
Authorization: Bearer {token}
Content-Type: application/json

{
  "siswa_id": "uuid-siswa"
}

Response:
{
  "success": true,
  "enrollment_code": "123456",
  "siswa": {
    "id": "uuid",
    "nama": "Ahmad Fauzi",
    "nis": "2024001"
  },
  "message": "Enrollment dimulai. Masukkan kode ke ESP32."
}
```

### **2. Get Pending Enrollments (ESP32)**
```http
GET /api/fingerprint/pending

Response:
{
  "success": true,
  "data": [
    {
      "code": "123456",
      "siswa_id": "uuid",
      "nama": "Ahmad Fauzi",
      "nis": "2024001",
      "status": "pending"
    }
  ]
}
```

### **3. Complete Enrollment (ESP32)**
```http
POST /api/fingerprint/complete
Content-Type: application/json

{
  "enrollment_code": "123456",
  "fingerprint_template": 1,
  "confidence": 95
}

Response:
{
  "success": true,
  "message": "Enrollment berhasil",
  "data": {
    "siswa_id": "uuid",
    "nama": "Ahmad Fauzi",
    "nis": "2024001",
    "fingerprint_id": "FP0001"
  }
}
```

### **4. Cancel Enrollment (Admin)**
```http
POST /api/fingerprint/cancel
Authorization: Bearer {token}
Content-Type: application/json

{
  "enrollment_code": "123456"
}

Response:
{
  "success": true,
  "message": "Enrollment dibatalkan"
}
```

---

## 🎯 Fingerprint ID Format

### **Auto-Generated Format:**
```
FP0001, FP0002, FP0003, ...
```

- **Prefix**: FP
- **Number**: 4 digit (padded with zeros)
- **Unique**: Per siswa
- **Persistent**: Tidak berubah setelah enrollment

### **Mapping:**
- **Server**: `fingerprint_id` = "FP0001"
- **Sensor**: Template ID = 1, 2, 3, ...
- **Konversi**: ESP32 convert sensor ID → server format

---

## 🛠️ Troubleshooting

### **Enrollment Code Expired**
```
Problem: Code sudah expired (> 30 menit)
Solution: Admin start enrollment lagi
```

### **Fingerprint Not Clear**
```
Problem: Scan gagal / model creation failed
Solution:
- Pastikan jari bersih dan kering
- Tekan jari dengan tekanan sedang
- Hindari geser jari saat scan
- Ulangi enrollment
```

### **ESP32 Can't Connect**
```
Problem: ESP32 tidak bisa polling
Solution:
- Check WiFi connection
- Check SERVER_URL correct
- Check firewall
- Ping server dari ESP32
```

### **Duplicate Fingerprint**
```
Problem: Jari sudah terdaftar
Solution:
- Hapus data lama dari sensor
- Re-enroll dengan jari berbeda
```

---

## 📊 Status Flow

```
[Admin Create Siswa]
         ↓
   (fingerprint_id: null)
         ↓
[Admin Start Enrollment]
         ↓
   (Session created)
         ↓
[ESP32 Polling]
         ↓
   (Enrollment detected)
         ↓
[ESP32 Scan 3x]
         ↓
   (Template created)
         ↓
[ESP32 Send Complete]
         ↓
   (Server update siswa)
         ↓
(fingerprint_id: "FP0001")
         ↓
   [ACTIVE - Ready]
```

---

## 🔐 Security

1. **Admin-only**: Hanya admin yang bisa start enrollment
2. **Time-limited**: Session expires 30 menit
3. **One-time use**: Code hilang setelah complete
4. **Validation**: Server validate enrollment_code
5. **No duplicates**: Prevent duplicate fingerprint_id

---

## 💡 Best Practices

1. **Clean Finger**: Pastikan jari bersih sebelum scan
2. **Consistent Pressure**: Tekan dengan tekanan sama 3x
3. **Same Finger**: Gunakan jari yang sama untuk 3 scan
4. **Good Lighting**: Pastikan sensor tidak terkena cahaya terang langsung
5. **Multiple Attempts**: Jika gagal, ulangi dari awal

---

## 📱 ESP32 Usage

### **Normal Mode (Presensi):**
```
- Tunggu di idle
- User tap fingerprint
- Otomatis kirim ke server
- Tampilkan hasil di LCD
```

### **Enrollment Mode:**
```
- Tekan tombol (D0)
- Check pending enrollment
- Jika ada: Scan 3x
- Send ke server
- Kembali ke normal mode
```

---

## 🎓 Tips untuk Sekolah

1. **Batch Enrollment**: 
   - Enroll semua siswa 1 kelas sekaligus
   - Admin buka multiple sessions
   - ESP32 process satu-satu

2. **Backup Data**:
   - Export template dari sensor (optional)
   - Backup database fingerprint_id

3. **Re-Enrollment**:
   - Jika siswa luka jari
   - Gunakan jari berbeda
   - Update fingerprint_id

4. **Quality Control**:
   - Test presensi setelah enrollment
   - Pastikan recognition rate tinggi
   - Re-enroll jika confidence rendah

---

Sistem enrollment siap digunakan! 🎉
