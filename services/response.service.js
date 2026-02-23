// ============================================
// UTILITAS - Fungsi Utilitas Umum
// ============================================

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export function jsonResponse(data, status = 200) {
  const body = JSON.stringify(data);

  return new Response(body, {
    status,
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(body).toString(),
      Connection: "keep-alive",
      "Keep-Alive": "timeout=5",
    },
  });
}

export function errorResponse(message, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status });
}

export async function logActivity(userId, aksi, detail, request) {
  try {
    let safeUserId = null;

    // ✅ Validasi userId ke database
    if (typeof userId === "string") {
      const exists = await prisma.pengguna.findUnique({
        where: { id: userId },
        select: { id: true },
      });

      if (exists) {
        safeUserId = userId;
      }
    }

    const ipAddress =
      request?.headers?.get("x-forwarded-for") ||
      request?.headers?.get("x-real-ip") ||
      "unknown";

    const userAgent = request?.headers?.get("user-agent") || "unknown";

    await prisma.logAktivitas.create({
      data: {
        id_pengguna: safeUserId, // ✅ 100% aman
        aksi,
        detail: detail ? JSON.stringify(detail) : null,
        ip_address: ipAddress,
        user_agent: userAgent,
      },
    });
  } catch (error) {
    // ⛔ log tidak boleh menjatuhkan proses utama
    console.error("Error logging activity:", error.message);
  }
}

export function getPresensiStatus(waktu) {
  // Pastikan WIB
  const now = new Date(
    new Date(waktu).toLocaleString("en-US", {
      timeZone: "Asia/Jakarta",
    }),
  );

  const jamMasuk = process.env.JAM_MASUK || "06:00";
  const jamTutup = process.env.JAM_TUTUP || "09:00";
  const jamBatas = process.env.JAM_BATAS_KETERLAMBATAN || "07:00";

  const [inH, inM] = jamMasuk.split(":").map(Number);
  const [bH, bM] = jamBatas.split(":").map(Number);
  const [tH, tM] = jamTutup.split(":").map(Number);

  const start = new Date(now);
  start.setHours(inH, inM, 0, 0);

  const batas = new Date(now);
  batas.setHours(bH, bM, 0, 0);

  const end = new Date(now);
  end.setHours(tH, tM, 0, 0);

  if (now < start || now > end) return "DITOLAK";
  if (now <= batas) return "HADIR";
  return "TERLAMBAT";
}
