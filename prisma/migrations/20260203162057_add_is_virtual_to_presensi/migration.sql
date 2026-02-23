-- CreateTable
CREATE TABLE "pengguna" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "peran" TEXT NOT NULL,
    "no_telepon" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" TEXT NOT NULL,
    "nama_kelas" TEXT NOT NULL,
    "tingkat" INTEGER NOT NULL,
    "tahun_ajaran" TEXT NOT NULL,
    "id_guru" TEXT,
    "id_wali_kelas" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "siswa" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "fingerprint_id" TEXT NOT NULL,
    "id_kelas" TEXT NOT NULL,
    "no_telepon_ortu" TEXT,
    "jenis_kelamin" TEXT NOT NULL,
    "alamat" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "presensi" (
    "id" TEXT NOT NULL,
    "id_siswa" TEXT NOT NULL,
    "id_perangkat" TEXT,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "waktu" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "keterangan" TEXT,
    "is_virtual" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "presensi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "perangkat" (
    "id_perangkat" TEXT NOT NULL,
    "nama_perangkat" TEXT NOT NULL,
    "lokasi" TEXT,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "last_ping" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "perangkat_pkey" PRIMARY KEY ("id_perangkat")
);

-- CreateTable
CREATE TABLE "konfigurasi" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "deskripsi" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "konfigurasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_aktivitas" (
    "id" TEXT NOT NULL,
    "id_pengguna" TEXT,
    "aksi" TEXT NOT NULL,
    "detail" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_aktivitas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_nama_kelas_key" ON "kelas"("nama_kelas");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_fingerprint_id_key" ON "siswa"("fingerprint_id");

-- CreateIndex
CREATE UNIQUE INDEX "presensi_id_siswa_tanggal_key" ON "presensi"("id_siswa", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "konfigurasi_key_key" ON "konfigurasi"("key");

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_id_guru_fkey" FOREIGN KEY ("id_guru") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_id_wali_kelas_fkey" FOREIGN KEY ("id_wali_kelas") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "siswa" ADD CONSTRAINT "siswa_id_kelas_fkey" FOREIGN KEY ("id_kelas") REFERENCES "kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi" ADD CONSTRAINT "presensi_id_perangkat_fkey" FOREIGN KEY ("id_perangkat") REFERENCES "perangkat"("id_perangkat") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi" ADD CONSTRAINT "presensi_id_siswa_fkey" FOREIGN KEY ("id_siswa") REFERENCES "siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_aktivitas" ADD CONSTRAINT "log_aktivitas_id_pengguna_fkey" FOREIGN KEY ("id_pengguna") REFERENCES "pengguna"("id") ON DELETE SET NULL ON UPDATE CASCADE;
