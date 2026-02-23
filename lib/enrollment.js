// lib/enrollment.js
// =======================================
// Enrollment Management - ADMIN (FIXED)
// =======================================

import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { authorize } from "@/lib/auth";
import crypto from "crypto";

/* ================================
   RESPONSE HELPERS
================================ */

function jsonResponse(data, status = 200) {
  return NextResponse.json(data, { status });
}

function errorResponse(message, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

/* ================================
   ACTIVITY LOGGER
================================ */

async function logActivity(userId, aksi, detail, request) {
  try {
    const ipAddress =
      request?.headers?.get("x-forwarded-for") ||
      request?.headers?.get("x-real-ip") ||
      "unknown";

    const userAgent = request?.headers?.get("user-agent") || "unknown";

    await prisma.logAktivitas.create({
      data: {
        id_pengguna: userId || null,
        aksi,
        detail: JSON.stringify(detail),
        ip_address: ipAddress,
        user_agent: userAgent,
      },
    });
  } catch (error) {
    console.error("Error logging activity:", error);
  }
}

/* ================================
   UTIL: FIND EMPTY TEMPLATE SLOT
================================ */

async function findAvailableTemplateId() {
  const used = await prisma.siswa.findMany({
    where: {
      fingerprint_id: { not: null },
    },
    select: { fingerprint_id: true },
  });

  const usedIds = used.map((u) => u.fingerprint_id);

  let next = 1;
  while (usedIds.includes(next)) {
    next++;
  }

  return next;
}

/* ================================
   START ENROLLMENT (ADMIN)
================================ */

async function handleStartEnrollment(request) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  console.log("AUTH DEBUG:", authorized, user);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const { siswa_id } = await request.json();
    if (!siswa_id) {
      return errorResponse("siswa_id wajib diisi");
    }

    const siswa = await prisma.siswa.findUnique({
      where: { id: siswa_id },
    });

    if (!siswa) {
      return errorResponse("Siswa tidak ditemukan", 404);
    }

    if (!siswa.aktif) {
      return errorResponse("Siswa sudah nonaktif");
    }

    // ✅ CEK STATUS FINGERPRINT — FSM LOGIC
    switch (siswa.fingerprint_status) {
      case "BELUM_DAFTAR":
      case "DICABUT":
        // ✅ Boleh enroll (baru atau re-enroll setelah dicabut)
        break;
      case "PROSES":
        return errorResponse("Enrollment sedang berlangsung", 409);
      case "TERDAFTAR":
        return errorResponse("Fingerprint sudah terdaftar dan aktif", 409);
      default:
        return errorResponse("Status fingerprint tidak valid", 400);
    }

    // 🔥 Cari slot kosong
    const templateId = await findAvailableTemplateId();

    // 🔑 Generate enrollment code (opsional, untuk UI)
    const enrollmentCode = crypto.randomBytes(3).toString("hex").toUpperCase();
    const enrollmentKey = `ENROLLMENT_${enrollmentCode}`;

    // 🔒 Atomic transaction
    await prisma.$transaction(async (tx) => {
      await tx.siswa.update({
        where: { id: siswa_id },
        data: {
          fingerprint_status: "PROSES",
          fingerprint_id: templateId,
        },
      });

      await tx.konfigurasi.create({
        data: {
          key: enrollmentKey,
          value: JSON.stringify({
            siswa_id: siswa.id,
            nama: siswa.nama,
            template_id: templateId,
            status: "pending",
            started_at: new Date().toISOString(),
          }),
          deskripsi: "Enrollment fingerprint (PENDING)",
        },
      });
    });

    await logActivity(
      user.id,
      "START_ENROLLMENT",
      { siswa_id, template_id: templateId },
      request,
    );

    return jsonResponse({
      success: true,
      enrollment_code: enrollmentCode,
      template_id: templateId,
      siswa: {
        id: siswa.id,
        nama: siswa.nama,
      },
    });
  } catch (error) {
    console.error("Start enrollment error:", error);

    if (error.code === "P2002") {
      return errorResponse("Enrollment sedang berlangsung", 409);
    }

    return errorResponse("Error starting enrollment", 500);
  }
}

/* ================================
   GET PENDING ENROLLMENTS (ADMIN)
================================ */

async function handleGetPendingEnrollments(request) {
  const { authorized } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const enrollments = await prisma.konfigurasi.findMany({
      where: {
        key: { startsWith: "ENROLLMENT_" },
      },
    });

    const pending = enrollments
      .map((e) => {
        try {
          const data = JSON.parse(e.value);
          if (data.status !== "pending") return null;

          return {
            code: e.key.replace("ENROLLMENT_", ""),
            ...data,
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    return jsonResponse({
      success: true,
      data: pending,
    });
  } catch (error) {
    console.error("Get pending enrollments error:", error);
    return errorResponse("Error getting pending enrollments", 500);
  }
}

/* ================================
   CANCEL ENROLLMENT (ADMIN)
================================ */

async function handleCancelEnrollment(request) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const { enrollment_code } = await request.json();
    if (!enrollment_code) {
      return errorResponse("Enrollment code required");
    }

    const enrollmentKey = `ENROLLMENT_${enrollment_code}`;

    const enrollment = await prisma.konfigurasi.findUnique({
      where: { key: enrollmentKey },
    });

    if (!enrollment) {
      return errorResponse("Enrollment tidak ditemukan", 404);
    }

    const data = JSON.parse(enrollment.value);

    await prisma.$transaction(async (tx) => {
      await tx.konfigurasi.delete({
        where: { key: enrollmentKey },
      });

      await tx.siswa.update({
        where: { id: data.siswa_id },
        data: {
          fingerprint_status: "BELUM_DAFTAR",
          fingerprint_id: null,
        },
      });
    });

    await logActivity(
      user.id,
      "CANCEL_ENROLLMENT",
      { enrollment_code },
      request,
    );

    return jsonResponse({
      success: true,
      message: "Enrollment dibatalkan",
    });
  } catch (error) {
    console.error("Cancel enrollment error:", error);
    return errorResponse("Error canceling enrollment", 500);
  }
}

export {
  handleStartEnrollment,
  handleGetPendingEnrollments,
  handleCancelEnrollment,
};
