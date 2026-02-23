// =======================================================
// IOT SERVICE
// Presensi IoT + Fingerprint ACK
// =======================================================

import prisma from "@/lib/prisma";
import {
  sendWhatsAppNotification,
  getNotificationTemplate,
} from "@/lib/whatsapp";
import {
  jsonResponse,
  errorResponse,
  getPresensiStatus,
} from "./response.service";
import { cekHariLibur } from "@/lib/hari-libur";

/* =======================================================
   HELPER
======================================================= */

function mapStatusCode(status) {
  if (status === "HADIR") return "H";
  if (status === "TERLAMBAT") return "T";
  return status;
}

/* =======================================================
   IOT PRESENSI
======================================================= */

export async function handleIoTPresensi(request) {
  try {
    const body = await request.json();
    const { fingerprint_id, id_perangkat } = body;

    console.log("[IOT PRESENSI] Incoming:", { fingerprint_id, id_perangkat });

    if (!fingerprint_id || !id_perangkat) {
      return jsonResponse(
        {
          success: false,
          code: "INVALID_PAYLOAD",
          message: "Fingerprint ID dan ID perangkat harus diisi",
        },
        400,
      );
    }

    /* ===== VALIDASI PERANGKAT ===== */

    const perangkat = await prisma.perangkat.findUnique({
      where: { id_perangkat },
    });

    if (!perangkat) {
      console.log("[IOT PRESENSI] ❌ DEVICE_INVALID — id_perangkat:", id_perangkat);
      return jsonResponse(
        {
          success: false,
          code: "DEVICE_INVALID",
          message: "Perangkat tidak terdaftar",
        },
        404,
      );
    }

    if (!perangkat.status)
      return jsonResponse(
        {
          success: false,
          code: "DEVICE_INACTIVE",
          message: "Perangkat tidak aktif",
        },
        403,
      );

    await prisma.perangkat.update({
      where: { id_perangkat },
      data: { last_ping: new Date() },
    });

    /* ===== VALIDASI SISWA ===== */

    const siswa = await prisma.siswa.findUnique({
      where: { fingerprint_id },
      include: { kelas: true },
    });

    if (!siswa) {
      console.log("[IOT PRESENSI] ❌ FP_INVALID — fingerprint_id:", fingerprint_id);
      return jsonResponse(
        {
          success: false,
          code: "FP_INVALID",
          message: "Fingerprint ID tidak terdaftar",
        },
        404,
      );
    }

    if (!siswa.aktif)
      return jsonResponse(
        {
          success: false,
          code: "SISWA_NONAKTIF",
          message: "Siswa tidak aktif",
        },
        403,
      );

    if (siswa.fingerprint_status !== "TERDAFTAR") {
      return jsonResponse(
        {
          success: false,
          code: "FP_INACTIVE",
          message:
            siswa.fingerprint_status === "DICABUT"
              ? "Fingerprint telah dicabut"
              : "Fingerprint belum aktif",
        },
        403,
      );
    }

    /* ===== CEK HARI LIBUR / WEEKEND ===== */

    const hariLiburInfo = await cekHariLibur(new Date());
    if (hariLiburInfo) {
      console.log("[IOT PRESENSI] ⛔ HARI_LIBUR —", hariLiburInfo.alasan);
      return jsonResponse(
        {
          success: false,
          code: "HARI_LIBUR",
          message: hariLiburInfo.alasan,
        },
        403,
      );
    }

    /* ===== CEK DOUBLE PRESENSI ===== */

    // Gunakan tanggal WIB agar konsisten dengan query di presensi.service
    const nowWIB = new Date(
      new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" })
    );
    const today = new Date(nowWIB.getFullYear(), nowWIB.getMonth(), nowWIB.getDate());

    const existing = await prisma.presensi.findUnique({
      where: {
        id_siswa_tanggal: {
          id_siswa: siswa.id,
          tanggal: today,
        },
      },
    });

    if (existing) {
      return jsonResponse(
        {
          success: false,
          code: "SUDAH_ABSEN",
          message: "Siswa sudah melakukan presensi hari ini",
          data: {
            nama: siswa.nama,
            kelas: siswa.kelas.nama_kelas,
            waktu_presensi: existing.waktu,
            status: existing.status,
          },
        },
        409,
      );
    }

    /* ===== TENTUKAN STATUS ===== */

    const waktu = new Date();
    const status = getPresensiStatus(waktu);

    if (status === "DITOLAK") {
      return jsonResponse(
        {
          success: false,
          code: "ABSEN_DITUTUP",
          message: "Presensi di luar jam operasional",
        },
        403,
      );
    }

    /* ===== SIMPAN PRESENSI ===== */

    await prisma.presensi.create({
      data: {
        id_siswa: siswa.id,
        id_kelas: siswa.id_kelas,
        id_perangkat,
        tanggal: today,
        waktu,
        status,
      },
    });

    /* ===== WHATSAPP NOTIFIKASI ===== */

    if (status === "TERLAMBAT" && siswa.no_telepon_ortu) {
      const message = getNotificationTemplate("TERLAMBAT", {
        nama_siswa: siswa.nama,
        tanggal: today.toLocaleDateString("id-ID"),
        waktu: waktu.toLocaleTimeString("id-ID"),
        kelas: siswa.kelas.nama_kelas,
      });

      sendWhatsAppNotification({
        phone: siswa.no_telepon_ortu,
        message,
      }).catch((err) => console.error("WhatsApp notification error:", err));
    }

    /* ===== RESPONSE FINAL ===== */

    return jsonResponse(
      {
        success: true,
        code: mapStatusCode(status),
        message: `Presensi berhasil: ${status}`,
        data: {
          nama: siswa.nama,
          kelas: siswa.kelas.nama_kelas,
          waktu: waktu.toISOString(),
          status,
        },
      },
      201,
    );
  } catch (error) {
    console.error("IoT Presensi Error:", error);
    return jsonResponse(
      {
        success: false,
        code: "SERVER_ERROR",
        message: "Terjadi kesalahan sistem",
      },
      500,
    );
  }
}

/* =======================================================
   IOT FINGERPRINT DELETE ACK
======================================================= */

export async function handleFingerprintDeleteAck(request) {
  try {
    const body = await request.json();
    const { delete_id, success } = body;

    if (!delete_id) return errorResponse("delete_id wajib diisi", 400);

    const queue = await prisma.fingerprintDeleteQueue.findUnique({
      where: { id: delete_id },
    });

    if (!queue) return errorResponse("Delete task tidak ditemukan", 404);

    await prisma.fingerprintDeleteQueue.update({
      where: { id: delete_id },
      data: { status: success ? "SUCCESS" : "FAILED" },
    });

    if (success) {
      await prisma.siswa.updateMany({
        where: {
          fingerprint_id: queue.template_id,
          fingerprint_status: "DICABUT",
        },
        data: {
          fingerprint_status: "BELUM_DAFTAR",
          fingerprint_id: null,
        },
      });
    }

    return jsonResponse({ success: true });
  } catch (error) {
    console.error("Fingerprint delete ACK error:", error);
    return errorResponse("Server error", 500);
  }
}
