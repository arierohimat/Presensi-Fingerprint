# 🚀 Quick Start Guide - IoT Attendance System

## ✅ Sistem Sudah Siap!

Semua komponen sudah ter-install dan siap digunakan:
- ✅ Backend API (Complete)
- ✅ Frontend UI (8 Pages)
- ✅ Database Schema (PostgreSQL)
- ✅ Authentication (JWT)
- ✅ IoT Integration (ESP32)

## 📋 Langkah Cepat Memulai

### 1. Akses Aplikasi
```
URL: http://localhost:3000
```

### 2. Login
Gunakan salah satu akun demo:

**Admin** (Full Access)
- Email: `admin@mts.sch.id`
- Password: `password123`

**Guru** (Limited Access)
- Email: `guru1@mts.sch.id`
- Password: `password123`

**Wali Kelas** (Limited Access)
- Email: `walikelas@mts.sch.id`
- Password: `password123`

### 3. Explore Menu
Setelah login, Anda bisa akses:
- 📊 **Dashboard** - Statistik kehadiran hari ini
- 👥 **Siswa** - Data siswa dengan RFID
- 🏫 **Kelas** - Manajemen kelas
- ✅ **Presensi** - Riwayat presensi (+ Export Excel)
- 📱 **Perangkat** - Kelola ESP32 (Admin only)
- 👤 **Pengguna** - User management (Admin only)
- 📜 **Log Aktivitas** - Audit trail (Admin only)

## 🧪 Test IoT Endpoint

Simulasi presensi dari ESP32:

```bash
# Test dengan siswa yang sudah ada (RFID: A1B2C3D4)
curl -X POST http://localhost:3000/api/presensi/iot \
  -H "Content-Type: application/json" \
  -d '{
    "rfid": "A1B2C3D4",
    "id_perangkat": "ESP32-01"
  }'
```

**Response Sukses:**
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

## 📱 Fitur-Fitur Utama

### Dashboard
- Real-time statistics
- Grafik kehadiran
- Info IoT endpoint

### Siswa
- ➕ Tambah siswa baru
- ✏️ Edit data siswa
- 🗑️ Hapus siswa (soft delete)
- 🔍 Search by nama/NIS/RFID
- 📋 Kelas assignment

### Kelas
- Card-based layout
- Jumlah siswa per kelas
- Guru & wali kelas info
- Tingkat 7, 8, 9

### Presensi
- 📅 Filter by tanggal
- 🏫 Filter by kelas
- 📥 Export to Excel
- 🟢 Status: HADIR/TERLAMBAT/TIDAK_HADIR

### Perangkat (Admin Only)
- ➕ Register ESP32 baru
- 🔄 Toggle aktif/nonaktif
- 📍 Location tracking
- 🔔 Last ping indicator

### Pengguna (Admin Only)
- ➕ Tambah admin/guru/wali kelas
- 🔐 Password management
- 👥 Role assignment
- ✅ Status aktif/nonaktif

### Log Aktivitas (Admin Only)
- 📜 Audit trail
- 🎯 Action tracking
- 🌐 IP & user agent
- 📊 Timeline view

## 🎨 UI Features

- **Responsive Design**: Desktop & Mobile
- **Dark Mode**: Auto-detect system theme
- **Loading States**: Skeleton loaders
- **Empty States**: Helpful messages
- **Toast Notifications**: Success/error feedback
- **Search & Filter**: Easy data finding
- **Modal Forms**: Clean CRUD operations
- **Status Badges**: Color-coded indicators

## 🔧 Konfigurasi

### Jam Presensi
Edit di `.env`:
```env
JAM_MULAI_PRESENSI=06:30
JAM_BATAS_KETERLAMBATAN=07:00
```

### WhatsApp Notification (Optional)
```env
FONNTE_API_KEY=your_api_key_here
FONNTE_SENDER=your_sender_number
ENABLE_WHATSAPP_NOTIFICATION=true
```

## 📊 Database Info

Semua tabel menggunakan Bahasa Indonesia:
- `pengguna` - Users
- `siswa` - Students
- `kelas` - Classes
- `presensi` - Attendance
- `perangkat` - ESP32 Devices
- `konfigurasi` - Config
- `log_aktivitas` - Audit Log

## 🐛 Troubleshooting

### Can't Login?
- Pastikan PostgreSQL running
- Check DATABASE_URL di `.env`
- Run: `npx prisma db push`
- Run: `curl -X POST http://localhost:3000/api/seed`

### Menu Not Found?
- Restart Next.js: `sudo supervisorctl restart nextjs`
- Clear cache: `rm -rf /app/.next`

### API Error?
- Check logs: `tail -f /var/log/supervisor/nextjs.out.log`
- Test API: `curl http://localhost:3000/api`

## 📞 API Endpoints

### Public
- `POST /api/presensi/iot` - IoT attendance

### Auth
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile

### Protected (Require Auth)
- `GET /api/dashboard/stats` - Dashboard stats
- `GET /api/siswa` - List students
- `POST /api/siswa` - Create student (Admin)
- `PUT /api/siswa/:id` - Update student (Admin)
- `DELETE /api/siswa/:id` - Delete student (Admin)
- `GET /api/kelas` - List classes
- `POST /api/kelas` - Create class (Admin)
- `GET /api/presensi` - List attendance
- `GET /api/export/presensi` - Export Excel
- `GET /api/perangkat` - List devices (Admin)
- `POST /api/perangkat` - Create device (Admin)
- `PUT /api/perangkat/:id` - Update device (Admin)
- `GET /api/pengguna` - List users (Admin)
- `POST /api/pengguna` - Create user (Admin)
- `GET /api/log-aktivitas` - Activity logs (Admin)

## 🎯 Next Steps

1. ✅ Explore semua menu
2. ✅ Tambah beberapa siswa
3. ✅ Test IoT endpoint
4. ✅ Export data ke Excel
5. ✅ Setup ESP32 (lihat README.md)
6. ✅ Deploy to production (Vercel)

## 📚 Dokumentasi Lengkap

- `README.md` - Complete documentation
- `POSTGRESQL_SETUP.md` - Database setup guide
- `QUICK_START.md` - This file

**Selamat menggunakan! 🎉**
