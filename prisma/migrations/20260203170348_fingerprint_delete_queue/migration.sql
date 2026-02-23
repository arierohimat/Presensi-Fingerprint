-- CreateTable
CREATE TABLE "FingerprintDeleteQueue" (
    "id" TEXT NOT NULL,
    "template_id" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FingerprintDeleteQueue_pkey" PRIMARY KEY ("id")
);
