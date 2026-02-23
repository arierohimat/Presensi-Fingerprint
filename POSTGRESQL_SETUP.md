# PostgreSQL Setup Guide (Windows)

### untuk IoT Attendance System

## 🚨 IMPORTANT

Pastikan **PostgreSQL Service berjalan** sebelum menjalankan aplikasi (Prisma / Next.js).

---

## Option 1: Setup PostgreSQL Lokal (Windows – Development)

---

## Step 1: Install PostgreSQL (Windows)

1. Buka browser →
   👉 [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
2. Download **PostgreSQL Installer (EDB)**
3. Jalankan installer:
   - Pilih versi **PostgreSQL 15**
   - Catat **password user `postgres`**
   - Port default: **5432**
   - Biarkan komponen default (pgAdmin ikut terinstall)

✅ Setelah selesai, PostgreSQL otomatis terinstall sebagai **Windows Service**

---

## Step 2: Pastikan PostgreSQL Service Berjalan

### Cara 1: Lewat Services

1. Tekan **Win + R**
2. Ketik:

   ```
   services.msc
   ```

3. Cari:

   ```
   postgresql-x64-15
   ```

4. Pastikan status: **Running**
   - Jika belum → klik **Start**

---

### Cara 2: Lewat Command Prompt (Run as Administrator)

```bat
net start postgresql-x64-15
```

Cek status:

```bat
sc query postgresql-x64-15
```

---

## Step 3: Login ke PostgreSQL (Windows)

### Opsi A: Lewat Command Prompt

```bat
psql -U postgres
```

Jika `psql` tidak dikenali:

```bat
"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres
```

Masukkan password `postgres` saat diminta.

---

### Opsi B: Lewat pgAdmin (GUI)

1. Buka **pgAdmin 4**
2. Connect ke server
3. Gunakan Query Tool (lebih mudah untuk pemula)

---

## Step 4: Create Database & User

Di dalam **psql** atau **Query Tool pgAdmin**, jalankan:

```sql
CREATE DATABASE iot_presensi;

CREATE USER iot_user WITH PASSWORD 'your_secure_password';

GRANT ALL PRIVILEGES ON DATABASE iot_presensi TO iot_user;
```

Keluar dari psql:

```sql
\q
```

---

## Step 5: Update File `.env` (Windows)

Buka file `.env` di project Next.js:

```env
DATABASE_URL="postgresql://iot_user:your_secure_password@localhost:5432/iot_presensi"
```

⚠️ Pastikan:

- Tidak ada spasi
- Password sesuai
- Port `5432`

---

## Step 6: Run Prisma (Windows)

Buka **PowerShell / Command Prompt** di folder project:

```bat
cd C:\Projects\iot-attendance
```

Jalankan:

```bat
npx prisma generate
npx prisma db push
```

Jika sukses:

```
Your database is now in sync with your Prisma schema
```

---

## Step 7: Seed Database

### Via API

```bat
curl -X POST http://localhost:3000/api/seed
```

### Atau via Node script

```bat
node prisma\seed.js
```

---

## Option 2: PostgreSQL via Docker (Windows)

> Cocok jika pakai **Docker Desktop for Windows**

### Jalankan Container PostgreSQL

```bat
docker run --name iot-postgres ^
  -e POSTGRES_PASSWORD=postgres ^
  -e POSTGRES_DB=iot_presensi ^
  -p 5432:5432 ^
  -d postgres:15
```

Cek:

```bat
docker ps
```

### Update `.env`

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/iot_presensi"
```

---

## Verifikasi Koneksi (Windows)

### Test via psql

```bat
psql -U iot_user -d iot_presensi
```

### Test via Prisma

```bat
npx prisma db pull
```

---

## Cek Table Database

Di dalam psql:

```sql
\dt
```

Harus muncul:

```
pengguna
siswa
kelas
presensi
perangkat
konfigurasi
log_aktivitas
```

---

## Troubleshooting (Windows)

### ❌ Error: Can't reach database server

```bat
net start postgresql-x64-15
```

Cek port:

```bat
netstat -ano | findstr 5432
```

---

### ❌ Error: password authentication failed

Login sebagai postgres:

```bat
psql -U postgres
```

Reset password:

```sql
ALTER USER iot_user WITH PASSWORD 'new_password';
```

Update `.env`

---

### ❌ Error: database does not exist

```bat
createdb -U postgres iot_presensi
```

Atau:

```sql
CREATE DATABASE iot_presensi;
```

---

### ❌ Permission denied

```sql
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO iot_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO iot_user;
```

---

## Production Recommendations (Windows)

1. ✅ Gunakan **Supabase / Railway / Neon**
2. ✅ Aktifkan SSL:

```env
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
```

3. ✅ Backup rutin
4. ✅ Connection pooling (PgBouncer)
5. ✅ Jangan pakai user `postgres` di production

---

## Quick Start (Windows)

```bat
:: 1. Pastikan PostgreSQL jalan
net start postgresql-x64-15

:: 2. Masuk project
cd C:\Projects\iot-attendance

:: 3. Prisma
npx prisma generate
npx prisma db push

:: 4. Seed
curl -X POST http://localhost:3000/api/seed

:: 5. Jalankan app
npm run dev
```

Akses:

```
http://localhost:3000
```

---

## Next Steps

- 🔧 **Sesuaikan dengan Prisma schema kamu**
- 🧪 **Buat checklist debugging Windows**
- 📘 **Ringkas jadi 1 halaman dokumentasi KP / TA**

# PostgreSQL Setup Guide untuk IoT Attendance System

## 🚨 IMPORTANT: PostgreSQL Database Setup Required

Sistem ini memerlukan PostgreSQL database yang berjalan. Berikut cara setupnya:

## Option 1: Setup PostgreSQL Lokal (Development)

### Step 1: Install PostgreSQL

```bash
# Untuk Debian/Ubuntu
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Untuk macOS
brew install postgresql@15
brew services start postgresql@15

# Untuk Windows
# Download installer dari: https://www.postgresql.org/download/windows/
```

### Step 2: Start PostgreSQL Service

```bash
# Debian/Ubuntu
sudo systemctl start postgresql
sudo systemctl enable postgresql
sudo systemctl status postgresql

# macOS
brew services start postgresql@15

# Manual start (any OS)
pg_ctl -D /usr/local/var/postgres start
```

### Step 3: Create Database & User

```bash
# Login ke PostgreSQL
sudo -u postgres psql

# Atau jika tidak ada user postgres
psql postgres

# Di dalam psql prompt:
CREATE DATABASE iot_presensi;
CREATE USER iot_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE iot_presensi TO iot_user;
\q
```

### Step 4: Update .env File

```env
DATABASE_URL="postgresql://iot_user:your_secure_password@localhost:5432/iot_presensi"
```

### Step 5: Run Prisma Migrations

```bash
cd /app
npx prisma generate
npx prisma db push
```

### Step 6: Seed Database

```bash
# Via API
curl -X POST http://localhost:3000/api/seed

# Atau via Node script
node prisma/seed.js
```

## Option 2: Managed PostgreSQL (Production - RECOMMENDED)

### Supabase (Free tier available)

1. Buat account di https://supabase.com
2. Create new project
3. Copy connection string dari Settings > Database
4. Update .env:

```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
```

### Railway (Easy deployment)

1. Buat account di https://railway.app
2. New Project > Provision PostgreSQL
3. Copy DATABASE_URL dari Variables tab
4. Update .env dengan connection string

### Neon (Serverless Postgres)

1. Buat account di https://neon.tech
2. Create project
3. Copy connection string
4. Update .env

### Render (Free tier)

1. Buat account di https://render.com
2. New > PostgreSQL
3. Copy Internal Database URL
4. Update .env

## Option 3: Docker PostgreSQL

```bash
# Run PostgreSQL in Docker
docker run --name iot-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=iot_presensi \
  -p 5432:5432 \
  -d postgres:15

# Check if running
docker ps

# Update .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/iot_presensi"
```

## Verifikasi Koneksi

### Test Connection

```bash
# Via psql
psql postgresql://iot_user:password@localhost:5432/iot_presensi

# Via Prisma
cd /app
npx prisma db pull
```

### Check Tables

```sql
# Di dalam psql
\dt

# Should show:
# - pengguna
# - siswa
# - kelas
# - presensi
# - perangkat
# - konfigurasi
# - log_aktivitas
```

## Troubleshooting

### Error: "Can't reach database server"

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check port
sudo lsof -i :5432

# Check logs
sudo tail -f /var/log/postgresql/postgresql-15-main.log
```

### Error: "password authentication failed"

```bash
# Reset password
sudo -u postgres psql
ALTER USER postgres PASSWORD 'new_password';
\q
```

### Error: "database does not exist"

```bash
# Create database
createdb -U postgres iot_presensi

# Or via psql
sudo -u postgres psql
CREATE DATABASE iot_presensi;
```

### Permission Issues

```bash
# Grant permissions
sudo -u postgres psql -d iot_presensi
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO iot_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO iot_user;
```

## Production Recommendations

1. **Use Managed Service**: Supabase, Railway, atau Neon untuk production
2. **Enable SSL**: Update DATABASE_URL dengan `?sslmode=require`
3. **Backup Strategy**: Setup automated backups
4. **Connection Pooling**: Use PgBouncer untuk high traffic
5. **Monitoring**: Setup alerts untuk connection issues

## Quick Start Commands

```bash
# 1. Ensure PostgreSQL is running
sudo systemctl start postgresql

# 2. Create database
sudo -u postgres createdb iot_presensi

# 3. Run migrations
cd /app
npx prisma generate
npx prisma db push

# 4. Seed data
curl -X POST http://localhost:3000/api/seed

# 5. Start application
sudo supervisorctl restart nextjs

# 6. Access app
# http://localhost:3000
```

## Next Steps

After PostgreSQL is setup:

1. ✅ Login dengan akun demo
2. ✅ Explore dashboard
3. ✅ Test IoT API dengan Postman/curl
4. ✅ Setup ESP32 device
5. ✅ Configure WhatsApp notification (optional)
