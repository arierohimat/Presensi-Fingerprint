# 🎓 IoT Attendance Management System (Sistem Presensi IoT MTs)

Sistem manajemen presensi berbasis IoT menggunakan ESP32 dan RFID untuk sekolah MTs (Madrasah Tsanawiyah).

## ✨ Fitur Utama

### 🔐 Autentikasi & Authorization
- **Role-based Access Control**: Admin, Guru, Wali Kelas
- **JWT Authentication**: Token-based security
- **Session Management**: Auto-redirect untuk unauthorized access

### 📊 Dashboard
- **Real-time Statistics**: Hadir, Terlambat, Tidak Hadir
- **Tingkat Kehadiran**: Percentage tracking
- **Multi-role View**: Dashboard berbeda untuk setiap role

### 👥 Manajemen Siswa
- **CRUD Operations**: Create, Read, Update, Delete (Soft delete)
- **RFID Integration**: Setiap siswa memiliki RFID unik
- **Data Lengkap**: NIS, Nama, Kelas, No. Telepon Orang Tua

### 🏫 Manajemen Kelas
- **Multi-tingkat**: Kelas 7, 8, 9
- **Guru & Wali Kelas**: Assignment management
- **Tahun Ajaran**: Academic year tracking

### ✅ Presensi
- **IoT API Endpoint**: POST /api/presensi/iot untuk ESP32
- **Automatic Status**: HADIR/TERLAMBAT berdasarkan waktu
- **Duplicate Prevention**: 1 presensi per siswa per hari
- **History Tracking**: Riwayat lengkap presensi

### 📱 Perangkat ESP32
- **Device Management**: Aktivasi/deaktivasi perangkat
- **Location Tracking**: Lokasi perangkat
- **Last Ping**: Status koneksi real-time

### 📧 WhatsApp Notification (Optional)
- **Fonnte Integration**: Notifikasi ke orang tua
- **Auto-trigger**: Ketika siswa terlambat atau tidak hadir
- **Configurable**: Bisa diaktifkan/nonaktifkan

### 📥 Excel Export
- **Rekap Presensi**: Export data ke Excel
- **Filter by Date**: Range tanggal
- **Filter by Class**: Per kelas

### 📜 Audit Log
- **Activity Tracking**: Semua aktivitas dicatat
- **User Action Log**: Login, CRUD operations
- **IP & User Agent**: Tracking lengkap

## 🏗️ Tech Stack

### Frontend
- **Next.js 14**: App Router
- **React 18**: Server & Client Components
- **Tailwind CSS**: Utility-first CSS
- **shadcn/ui**: Beautiful component library
- **Lucide Icons**: Modern icon set

### Backend
- **Next.js API Routes**: Serverless functions
- **Prisma ORM**: Type-safe database access
- **PostgreSQL**: Production database
- **JWT**: Secure authentication
- **bcryptjs**: Password hashing

### IoT Integration
- **ESP32**: Microcontroller
- **RFID Reader**: RC522 or PN532
- **HTTP Protocol**: JSON payload

## 📁 Project Structure

```
/app
├── app/
│   ├── api/[[...path]]/route.js     # Backend API (ALL endpoints)
│   ├── login/page.jsx                # Login page
│   ├── dashboard/page.jsx            # Dashboard
│   ├── siswa/page.jsx                # Student management
│   ├── kelas/page.jsx                # Class management
│   ├── presensi/page.jsx             # Attendance records
│   ├── perangkat/page.jsx            # Device management
│   ├── pengguna/page.jsx             # User management
│   ├── log-aktivitas/page.jsx        # Activity logs
│   └── page.js                       # Home redirect
├── components/
│   ├── ui/                           # shadcn components
│   └── Sidebar.jsx                   # Navigation sidebar
├── lib/
│   ├── api.js                        # API client functions
│   ├── auth.js                       # Auth utilities
│   ├── prisma.js                     # Prisma client
│   └── whatsapp.js                   # WhatsApp integration
└── prisma/
    ├── schema.prisma                 # Database schema
    └── seed.js                       # Seed data script

```

## 🚀 Installation & Setup

### 1. Prerequisites
```bash
- Node.js 18+
- PostgreSQL 15+
- yarn or npm
```

### 2. Clone & Install
```bash
cd /app
yarn install
```

### 3. Database Setup

#### Install PostgreSQL (if not installed)
```bash
# Debian/Ubuntu
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Create Database
```bash
# Login as postgres user
sudo -u postgres psql

# Inside psql
CREATE DATABASE iot_presensi;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE iot_presensi TO postgres;
\q
```

#### Configure Environment
Edit `/app/.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/iot_presensi"
JWT_SECRET=your-super-secret-jwt-key-change-in-production-2024
FONNTE_API_KEY=          # Optional
FONNTE_SENDER=           # Optional
ENABLE_WHATSAPP_NOTIFICATION=false
JAM_MULAI_PRESENSI=06:30
JAM_BATAS_KETERLAMBATAN=07:00
```

### 4. Run Migrations
```bash
npx prisma generate
npx prisma db push
```

### 5. Seed Database
```bash
# Via API (easier)
curl -X POST http://localhost:3000/api/seed

# Or via script
node prisma/seed.js
```

### 6. Start Application
```bash
yarn dev
# or
sudo supervisorctl restart nextjs
```

## 👤 Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@mts.sch.id | password123 |
| Guru | guru1@mts.sch.id | password123 |
| Wali Kelas | walikelas@mts.sch.id | password123 |

## 📱 IoT ESP32 Integration

### Hardware Requirements
- ESP32 DevKit
- RFID Reader (RC522/PN532)
- Buzzer (optional)
- LED indicator (optional)

### API Endpoint
```http
POST /api/presensi/iot
Content-Type: application/json

{
  "rfid": "A1B2C3D4",
  "id_perangkat": "ESP32-01"
}
```

### Response Success
```json
{
  "success": true,
  "message": "Presensi berhasil: HADIR",
  "data": {
    "nama": "Ahmad Fauzi",
    "kelas": "7A",
    "waktu": "2025-06-15T06:45:00.000Z",
    "status": "HADIR"
  }
}
```

### Response Error (Duplicate)
```json
{
  "success": false,
  "message": "Siswa sudah melakukan presensi hari ini",
  "data": {
    "nama": "Ahmad Fauzi",
    "kelas": "7A",
    "waktu_presensi": "2025-06-15T06:45:00.000Z",
    "status": "HADIR"
  }
}
```

### ESP32 Sample Code (Arduino)
```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <MFRC522.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "http://your-server/api/presensi/iot";
const char* deviceId = "ESP32-01";

MFRC522 rfid(SS_PIN, RST_PIN);

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi Connected!");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) {
    return;
  }
  
  String rfidTag = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    rfidTag += String(rfid.uid.uidByte[i], HEX);
  }
  rfidTag.toUpperCase();
  
  sendAttendance(rfidTag);
  
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  delay(2000);
}

void sendAttendance(String rfid) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");
    
    StaticJsonDocument<200> doc;
    doc["rfid"] = rfid;
    doc["id_perangkat"] = deviceId;
    
    String jsonBody;
    serializeJson(doc, jsonBody);
    
    int httpCode = http.POST(jsonBody);
    
    if (httpCode > 0) {
      String payload = http.getString();
      Serial.println(payload);
      
      // Buzzer/LED feedback here
    }
    
    http.end();
  }
}
```

## 📊 Database Schema

### Tables (Bahasa Indonesia)
- **pengguna**: Users (Admin, Guru, Wali Kelas)
- **siswa**: Students with RFID
- **kelas**: Classes
- **presensi**: Attendance records
- **perangkat**: ESP32 devices
- **konfigurasi**: System configuration
- **log_aktivitas**: Activity audit log

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile

### Dashboard
- `GET /api/dashboard/stats` - Get statistics

### Siswa (Students)
- `GET /api/siswa` - Get all students
- `POST /api/siswa` - Create student
- `PUT /api/siswa/:id` - Update student
- `DELETE /api/siswa/:id` - Delete student (soft)

### Kelas (Classes)
- `GET /api/kelas` - Get all classes
- `POST /api/kelas` - Create class

### Presensi (Attendance)
- `POST /api/presensi/iot` - **IoT Endpoint** (ESP32)
- `GET /api/presensi` - Get attendance records
- `GET /api/export/presensi` - Export to Excel

### Perangkat (Devices)
- `GET /api/perangkat` - Get all devices
- `POST /api/perangkat` - Create device
- `PUT /api/perangkat/:id` - Update device

### Pengguna (Users)
- `GET /api/pengguna` - Get all users (Admin only)
- `POST /api/pengguna` - Create user (Admin only)

### Log Aktivitas
- `GET /api/log-aktivitas` - Get activity logs (Admin only)

## 🔐 Security Features

1. **JWT Authentication**: Secure token-based auth
2. **Password Hashing**: bcrypt with salt rounds
3. **Role-based Access**: Different permissions for each role
4. **SQL Injection Prevention**: Prisma ORM
5. **Device Validation**: Only active devices can record attendance
6. **Duplicate Prevention**: Unique constraint on attendance
7. **Audit Logging**: All actions are logged

## 📈 Deployment

### Option 1: Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 2: Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
RUN npx prisma generate
RUN yarn build
EXPOSE 3000
CMD ["yarn", "start"]
```

### Option 3: Traditional Server
```bash
yarn build
yarn start
# Setup nginx as reverse proxy
```

## 🎯 Production Checklist

- [ ] Change JWT_SECRET to strong random string
- [ ] Use managed PostgreSQL (Supabase/Railway/Neon)
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Setup backup strategy
- [ ] Enable error monitoring (Sentry)
- [ ] Setup CI/CD
- [ ] Configure rate limiting
- [ ] Enable logging
- [ ] Setup WhatsApp API (if needed)

## 🆘 Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Check connection
psql -U postgres -h localhost -d iot_presensi
```

### Prisma Issues
```bash
# Regenerate client
npx prisma generate

# Reset database
npx prisma db push --force-reset
```

### ESP32 Connection Issues
- Check WiFi credentials
- Verify server URL
- Check firewall settings
- Use HTTP (not HTTPS) for local testing

## 📝 License

MIT License - Feel free to use for educational or commercial purposes.

## 🤝 Support

For issues or questions:
- Open GitHub Issue
- Email: support@example.com

## 🎉 Credits

Built with ❤️ for Indonesian Islamic Schools (MTs)

**Technology Stack:**
- Next.js by Vercel
- Prisma ORM
- PostgreSQL
- shadcn/ui
- Tailwind CSS
