// =======================================
// Enrollment IoT (ESP8266) - INT VERSION
// =======================================

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

const ESP8266_API_KEY = process.env.ESP8266_API_KEY || "esp8266-secret";

function jsonResponse(data, status = 200) {
  return NextResponse.json(data, { status });
}

function errorResponse(message, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

function authorizeESP(request) {
  const apiKey = request.headers.get("x-api-key");
  return apiKey && apiKey === ESP8266_API_KEY;
}

/* ======================================================
   GET PENDING ENROLLMENT (ESP8266)
====================================================== */
export async function handleIoTPendingEnrollment(request) {
  if (!authorizeESP(request)) {
    return errorResponse("Unauthorized ESP", 401);
  }

  try {
    const rows = await prisma.konfigurasi.findMany({
      where: { key: { startsWith: "ENROLLMENT_" } },
    });

    const pending = rows
      .map((r) => {
        const data = JSON.parse(r.value);
        if (data.status !== "pending") return null;

        return {
          code: r.key.replace("ENROLLMENT_", ""),
          nama: data.nama,
          siswa_id: data.siswa_id,
          template_id: data.template_id,
        };
      })
      .filter(Boolean);

    return jsonResponse({ success: true, data: pending });
  } catch (err) {
    console.error(err);
    return errorResponse("Server error", 500);
  }
}

/* ======================================================
   COMPLETE ENROLLMENT (ESP8266)
====================================================== */
export async function handleIoTCompleteEnrollment(request) {
  if (!authorizeESP(request)) {
    return errorResponse("Unauthorized ESP", 401);
  }

  try {
    const { enrollment_code, fingerprint_template, confidence } =
      await request.json();

    console.log("[ENROLL COMPLETE] Incoming:", { enrollment_code, fingerprint_template, confidence });

    if (!enrollment_code || !fingerprint_template) {
      return errorResponse("Invalid payload", 400);
    }

    const templateId = parseInt(fingerprint_template, 10);
    const key = `ENROLLMENT_${enrollment_code}`;

    const row = await prisma.konfigurasi.findUnique({
      where: { key },
    });

    if (!row) return errorResponse("Enrollment not found", 404);

    const data = JSON.parse(row.value);
    console.log("[ENROLL COMPLETE] Enrollment data:", data);
    console.log("[ENROLL COMPLETE] templateId from ESP:", templateId, "| template_id from server:", data.template_id);

    if (data.status !== "pending") {
      // Jika sudah completed, kembalikan sukses (idempotent)
      console.log("[ENROLL COMPLETE] Already completed/failed, status:", data.status);
      return jsonResponse({
        success: true,
        message: "Enrollment sudah selesai sebelumnya",
        data: {
          siswa_id: data.siswa_id,
          template_id: data.fingerprint_id || templateId,
        },
      });
    }

    // Cek duplikasi — hanya tolak jika siswa LAIN yang ENROLLED menggunakan fingerprint ini
    const existing = await prisma.siswa.findFirst({
      where: {
        fingerprint_id: templateId,
        NOT: { id: data.siswa_id },
      },
    });

    if (existing) {
      console.log("[ENROLL COMPLETE] Duplikat ditemukan:", existing.nama, "status:", existing.fingerprint_status);

      if (existing.fingerprint_status === "DICABUT" || existing.fingerprint_status === "BELUM_DAFTAR") {
        // Siswa lama sudah DICABUT — bebaskan slot-nya agar bisa dipakai
        console.log("[ENROLL COMPLETE] ✅ Membebaskan slot dari siswa DICABUT:", existing.nama);
        await prisma.siswa.update({
          where: { id: existing.id },
          data: { fingerprint_id: null },
        });
      } else {
        // Siswa lain masih TERDAFTAR — tolak enrollment
        console.log("[ENROLL COMPLETE] ❌ DUPLICATE TERDAFTAR! Siswa:", existing.nama);
        await prisma.$transaction(async (tx) => {
          await tx.konfigurasi.update({
            where: { key },
            data: {
              value: JSON.stringify({
                ...data,
                status: "failed",
                error: `Fingerprint ID ${templateId} sudah digunakan oleh siswa aktif: ${existing.nama}`,
                failed_at: new Date().toISOString(),
              }),
            },
          });

          await tx.siswa.update({
            where: { id: data.siswa_id },
            data: {
              fingerprint_status: "BELUM_DAFTAR",
              fingerprint_id: null,
            },
          });
        });
        return errorResponse(
          `Fingerprint ID ${templateId} sudah digunakan oleh siswa: ${existing.nama}`,
          409,
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.siswa.update({
        where: { id: data.siswa_id },
        data: {
          fingerprint_id: templateId,
          fingerprint_status: "TERDAFTAR",
        },
      });

      await tx.konfigurasi.update({
        where: { key },
        data: {
          value: JSON.stringify({
            ...data,
            status: "completed",
            fingerprint_id: templateId,
            confidence: confidence || 0,
            completed_at: new Date().toISOString(),
          }),
        },
      });
    });

    return jsonResponse({
      success: true,
      data: {
        siswa_id: data.siswa_id,
        template_id: templateId,
      },
    });
  } catch (err) {
    console.error(err);
    return errorResponse("Server error", 500);
  }
}
