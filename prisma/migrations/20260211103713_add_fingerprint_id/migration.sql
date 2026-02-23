/*
  Warnings:

  - The `fingerprint_id` column on the `siswa` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "siswa" DROP COLUMN "fingerprint_id",
ADD COLUMN     "fingerprint_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "siswa_fingerprint_id_key" ON "siswa"("fingerprint_id");
