// ============================================
// LAYANAN PRESENSI MANUAL (IZIN / SAKIT)
// + BULK PRESENSI MANUAL
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse } from "@/services/response.service";

export async function handleCreatePresensiManual(request) {
  const { authorized } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const body = await request.json();
    const { id_siswa, tanggal, status, keterangan } = body;

    if (!id_siswa || !tanggal || !status) {
      return errorResponse("Data tidak lengkap", 400);
    }

    const allowedStatus = ["HADIR", "TERLAMBAT", "IZIN", "SAKIT", "ALFA"];
    const normalizedStatus = status.toUpperCase();

    if (!allowedStatus.includes(normalizedStatus)) {
      return errorResponse("Status presensi tidak valid", 400);
    }

    const [year, month, day] = tanggal.split("-");
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);

    // Fetch siswa untuk mendapatkan id_kelas
    const siswa = await prisma.siswa.findUnique({
      where: { id: id_siswa },
      select: { id_kelas: true, aktif: true },
    });

    if (!siswa) return errorResponse("Siswa tidak ditemukan", 404);
    if (!siswa.aktif) return errorResponse("Siswa tidak aktif", 400);

    const exists = await prisma.presensi.findUnique({
      where: {
        id_siswa_tanggal: {
          id_siswa,
          tanggal: date,
        },
      },
    });

    if (exists) {
      // Update existing record instead of error
      const updated = await prisma.presensi.update({
        where: {
          id_siswa_tanggal: {
            id_siswa,
            tanggal: date,
          },
        },
        data: {
          status: normalizedStatus,
          keterangan: keterangan || null,
        },
      });
      return jsonResponse({ success: true, data: updated, updated: true });
    }

    const presensi = await prisma.presensi.create({
      data: {
        id_siswa,
        id_kelas: siswa.id_kelas,
        tanggal: date,
        waktu: new Date(),
        status: normalizedStatus,
        keterangan: keterangan || null,
        id_perangkat: null,
      },
    });

    return jsonResponse({ success: true, data: presensi });
  } catch (err) {
    console.error("Presensi manual error:", err);
    return errorResponse("Gagal menyimpan presensi manual", 500);
  }
}

/**
 * Bulk manual presensi — saves multiple students' attendance at once
 * Body: { tanggal: "2026-02-22", items: [{ id_siswa: "...", status: "HADIR", keterangan: "" }, ...] }
 */
export async function handleBulkPresensiManual(request) {
  const { authorized } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const body = await request.json();
    const { tanggal, items } = body;

    if (!tanggal || !items || !Array.isArray(items) || items.length === 0) {
      return errorResponse("Data tidak lengkap", 400);
    }

    const allowedStatus = ["HADIR", "TERLAMBAT", "IZIN", "SAKIT", "ALFA"];

    const [year, month, day] = tanggal.split("-");
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);

    let created = 0;
    let updated = 0;
    let skipped = 0;
    const errors = [];

    for (const item of items) {
      try {
        if (!item.id_siswa || !item.status) {
          skipped++;
          continue;
        }

        const normalizedStatus = item.status.toUpperCase();
        if (!allowedStatus.includes(normalizedStatus)) {
          skipped++;
          continue;
        }

        // Skip ALFA — those are auto-generated, no need to save
        if (normalizedStatus === "ALFA") {
          skipped++;
          continue;
        }

        const siswa = await prisma.siswa.findUnique({
          where: { id: item.id_siswa },
          select: { id_kelas: true, aktif: true, nama: true },
        });

        if (!siswa || !siswa.aktif) {
          skipped++;
          continue;
        }

        const existing = await prisma.presensi.findUnique({
          where: {
            id_siswa_tanggal: {
              id_siswa: item.id_siswa,
              tanggal: date,
            },
          },
        });

        if (existing) {
          // Update existing record
          await prisma.presensi.update({
            where: {
              id_siswa_tanggal: {
                id_siswa: item.id_siswa,
                tanggal: date,
              },
            },
            data: {
              status: normalizedStatus,
              keterangan: item.keterangan || null,
            },
          });
          updated++;
        } else {
          // Create new record
          await prisma.presensi.create({
            data: {
              id_siswa: item.id_siswa,
              id_kelas: siswa.id_kelas,
              tanggal: date,
              waktu: new Date(),
              status: normalizedStatus,
              keterangan: item.keterangan || null,
              id_perangkat: null,
            },
          });
          created++;
        }
      } catch (itemErr) {
        errors.push({ id_siswa: item.id_siswa, error: itemErr.message });
      }
    }

    return jsonResponse({
      success: true,
      data: {
        created,
        updated,
        skipped,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  } catch (err) {
    console.error("Bulk presensi manual error:", err);
    return errorResponse("Gagal menyimpan presensi bulk", 500);
  }
}
