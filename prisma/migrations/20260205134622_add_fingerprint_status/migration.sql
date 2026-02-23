/*
  Warnings:

  - You are about to drop the `FingerprintDeleteQueue` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "FingerprintStatus" AS ENUM ('NONE', 'PENDING', 'ENROLLED', 'REVOKED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "DeleteQueueStatus" AS ENUM ('PENDING', 'SENT', 'SUCCESS', 'FAILED');

-- AlterTable
ALTER TABLE "siswa" ADD COLUMN     "fingerprint_status" "FingerprintStatus" NOT NULL DEFAULT 'NONE',
ALTER COLUMN "fingerprint_id" DROP NOT NULL;

-- DropTable
DROP TABLE "FingerprintDeleteQueue";

-- CreateTable
CREATE TABLE "fingerprint_delete_queue" (
    "id" TEXT NOT NULL,
    "template_id" INTEGER NOT NULL,
    "status" "DeleteQueueStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fingerprint_delete_queue_pkey" PRIMARY KEY ("id")
);
