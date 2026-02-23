// ============================================
// LAYANAN DASHBOARD - Logika Bisnis Dashboard
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse } from "./response.service";

export async function handleDashboardStats(request) {
  const { authorized, user } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(
    request,
  );

  if (!authorized) {
    return errorResponse("Unauthorized", 401);
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // ── Total siswa aktif ──
    const totalSiswa = await prisma.siswa.count({ where: { aktif: true } });

    // ── Presensi hari ini (hanya siswa aktif) ──
    const presensiHariIni = await prisma.presensi.findMany({
      where: {
        tanggal: { gte: today, lt: tomorrow },
        siswa: { aktif: true },
      },
      select: { status: true },
    });

    const totalHadir = presensiHariIni.filter(
      (p) => p.status === "HADIR",
    ).length;
    const totalTerlambat = presensiHariIni.filter(
      (p) => p.status === "TERLAMBAT",
    ).length;
    const totalIzin = presensiHariIni.filter(
      (p) => p.status === "IZIN",
    ).length;
    const totalSakit = presensiHariIni.filter(
      (p) => p.status === "SAKIT",
    ).length;
    const totalAlfa = presensiHariIni.filter(
      (p) => p.status === "ALFA",
    ).length;

    // ── Total yang tercatat kehadirannya (hadir + terlambat) ──
    const totalMasuk = totalHadir + totalTerlambat;

    // ── Belum absen = siswa aktif dikurangi yang sudah punya record hari ini ──
    const totalBelumAbsen = Math.max(0, totalSiswa - presensiHariIni.length);

    // ── Tingkat kehadiran (hadir+terlambat / total siswa) ──
    const tingkatKehadiran =
      totalSiswa > 0
        ? Math.min(100, Math.round((totalMasuk / totalSiswa) * 100))
        : 0;

    // ── Total kelas aktif ──
    const totalKelas = await prisma.kelas.count({ where: { aktif: true } });

    // ── Total perangkat aktif ──
    const totalPerangkat = await prisma.perangkat.count({
      where: { status: true },
    });

    // ── Siswa yang sudah fingerprint ──
    const totalFingerprintTerdaftar = await prisma.siswa.count({
      where: { aktif: true, fingerprint_status: "TERDAFTAR" },
    });

    // ── Tahun ajaran aktif ──
    const tahunAjaranAktif = await prisma.tahunAjaran.findFirst({
      where: { aktif: true },
      select: { nama: true, tanggal_mulai: true, tanggal_selesai: true },
    });

    // ── Presensi 7 hari terakhir (chart data) ──
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const nextD = new Date(d);
      nextD.setDate(nextD.getDate() + 1);

      const records = await prisma.presensi.count({
        where: {
          tanggal: { gte: d, lt: nextD },
          siswa: { aktif: true },
          status: { in: ["HADIR", "TERLAMBAT"] },
        },
      });

      last7Days.push({
        tanggal: d.toISOString().split("T")[0],
        hari: d.toLocaleDateString("id-ID", { weekday: "short" }),
        hadir: records,
      });
    }

    return jsonResponse({
      success: true,
      data: {
        hari_ini: {
          total_hadir: totalHadir,
          total_terlambat: totalTerlambat,
          total_izin: totalIzin,
          total_sakit: totalSakit,
          total_alfa: totalAlfa,
          total_masuk: totalMasuk,
          total_belum_absen: totalBelumAbsen,
          tingkat_kehadiran: tingkatKehadiran,
        },
        total_siswa: totalSiswa,
        total_kelas: totalKelas,
        total_perangkat: totalPerangkat,
        total_fingerprint: totalFingerprintTerdaftar,
        tahun_ajaran_aktif: tahunAjaranAktif,
        chart_7_hari: last7Days,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return errorResponse("Error fetching dashboard stats", 500);
  }
}
