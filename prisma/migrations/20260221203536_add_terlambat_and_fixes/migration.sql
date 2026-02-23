/*
  Warnings:

  - You are about to drop the column `tahun_ajaran` on the `kelas` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nama_kelas,id_tahun_ajaran]` on the table `kelas` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nis]` on the table `siswa` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `id_tahun_ajaran` to the `kelas` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `peran` on the `pengguna` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `id_kelas` to the `presensi` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `status` on the `presensi` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Peran" AS ENUM ('ADMIN', 'GURU', 'WALI_KELAS');

-- CreateEnum
CREATE TYPE "StatusPresensi" AS ENUM ('HADIR', 'TERLAMBAT', 'IZIN', 'SAKIT', 'ALFA');

-- CreateEnum
CREATE TYPE "AlasanNonaktif" AS ENUM ('LULUS', 'PINDAH', 'KELUAR', 'LAINNYA');

-- DropIndex
DROP INDEX "kelas_nama_kelas_key";

-- AlterTable
ALTER TABLE "fingerprint_delete_queue" ADD COLUMN     "id_siswa" TEXT;

-- AlterTable
ALTER TABLE "kelas" DROP COLUMN "tahun_ajaran",
ADD COLUMN     "id_tahun_ajaran" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "pengguna" DROP COLUMN "peran",
ADD COLUMN     "peran" "Peran" NOT NULL;

-- AlterTable
ALTER TABLE "presensi" ADD COLUMN     "id_kelas" TEXT NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "StatusPresensi" NOT NULL;

-- AlterTable
ALTER TABLE "siswa" ADD COLUMN     "alasan_nonaktif" "AlasanNonaktif",
ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "nis" TEXT;

-- CreateTable
CREATE TABLE "tahun_ajaran" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tanggal_mulai" TIMESTAMP(3) NOT NULL,
    "tanggal_selesai" TIMESTAMP(3) NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tahun_ajaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hari_libur" (
    "id" TEXT NOT NULL,
    "id_tahun_ajaran" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL,
    "keterangan" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hari_libur_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tahun_ajaran_nama_key" ON "tahun_ajaran"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "hari_libur_id_tahun_ajaran_tanggal_key" ON "hari_libur"("id_tahun_ajaran", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_nama_kelas_id_tahun_ajaran_key" ON "kelas"("nama_kelas", "id_tahun_ajaran");

-- CreateIndex
CREATE UNIQUE INDEX "siswa_nis_key" ON "siswa"("nis");

-- AddForeignKey
ALTER TABLE "hari_libur" ADD CONSTRAINT "hari_libur_id_tahun_ajaran_fkey" FOREIGN KEY ("id_tahun_ajaran") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_id_tahun_ajaran_fkey" FOREIGN KEY ("id_tahun_ajaran") REFERENCES "tahun_ajaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fingerprint_delete_queue" ADD CONSTRAINT "fingerprint_delete_queue_id_siswa_fkey" FOREIGN KEY ("id_siswa") REFERENCES "siswa"("id") ON DELETE SET NULL ON UPDATE CASCADE;
