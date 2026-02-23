// ============================================
// LAYANAN PRESENSI - Logika Bisnis Manajemen Presensi
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse } from "./response.service";
import { isWeekend, getNamaHari, isHariLiburDB } from "@/lib/hari-libur";

export async function handleGetPresensi(request) {
  const { authorized } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const url = new URL(request.url);
    const tanggal = url.searchParams.get("tanggal");
    const id_kelas = url.searchParams.get("id_kelas");
    const id_siswa = url.searchParams.get("id_siswa");
    const aktifParam = url.searchParams.get("aktif");

    if (!tanggal) {
      return errorResponse("Tanggal wajib diisi", 400);
    }

    const [year, month, day] = tanggal.split("-");
    const date = new Date(year, month - 1, day);
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    // =============================
    // CEK WEEKEND / HARI LIBUR
    // =============================
    const weekend = isWeekend(date);
    const liburDB = await isHariLiburDB(date);
    const isLibur = weekend || !!liburDB;
    const alasanLibur = weekend
      ? `Hari ${getNamaHari(date)} (akhir pekan)`
      : liburDB?.keterangan || null;

    // Filter aktif
    const siswaWhere = {
      ...(id_kelas && { id_kelas }),
      ...(id_siswa && { id: id_siswa }),
    };
    if (aktifParam === "true") siswaWhere.aktif = true;
    else if (aktifParam === "false") siswaWhere.aktif = false;
    else siswaWhere.aktif = true; // default: hanya aktif

    // =============================
    // 1. Ambil semua siswa (kelas)
    // =============================
    const siswaList = await prisma.siswa.findMany({
      where: siswaWhere,
      include: {
        kelas: true,
      },
    });

    // =============================
    // 2. Ambil presensi yang ada
    // =============================
    const presensiList = await prisma.presensi.findMany({
      where: {
        tanggal: {
          gte: start,
          lte: end,
        },
        ...(id_siswa && { id_siswa }),
        ...(id_kelas && { id_kelas }),
      },
      include: {
        siswa: {
          include: { kelas: true },
        },
        perangkat: true,
      },
    });

    // =============================
    // 3. Map presensi by siswa
    // =============================
    const presensiMap = new Map();
    presensiList.forEach((p) => {
      presensiMap.set(p.id_siswa, p);
    });

    // =============================
    // 4. Gabungkan + ALPHA otomatis
    // =============================
    const hasil = siswaList.map((siswa) => {
      const presensi = presensiMap.get(siswa.id);

      if (presensi) {
        return presensi;
      }

      // ❗ PRESENSI ALFA (VIRTUAL)
      return {
        id: null,
        id_siswa: siswa.id,
        tanggal: date,
        waktu: null,
        status: "ALFA",
        keterangan: "Tidak hadir tanpa keterangan",
        siswa,
        perangkat: null,
        is_virtual: true, // opsional (frontend)
      };
    });

    return jsonResponse({
      success: true,
      data: isLibur ? [] : hasil,
      is_libur: isLibur,
      alasan_libur: alasanLibur,
    });
  } catch (error) {
    console.error("Get presensi error:", error);
    return errorResponse("Error fetching presensi", 500);
  }
}
