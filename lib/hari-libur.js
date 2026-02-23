// ============================================
// HELPER HARI LIBUR & WEEKEND
// Cek apakah suatu tanggal adalah hari libur
// ============================================

import prisma from "@/lib/prisma";

/**
 * Cek apakah tanggal tertentu adalah hari Sabtu (6) atau Minggu (0)
 */
export function isWeekend(date) {
    const day = date.getDay();
    return day === 0 || day === 6; // Minggu = 0, Sabtu = 6
}

/**
 * Ambil nama hari dalam bahasa Indonesia
 */
export function getNamaHari(date) {
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    return days[date.getDay()];
}

/**
 * Cek apakah suatu tanggal adalah hari libur (dari database)
 * Mencari hari libur yang tanggalnya cocok di tahun ajaran aktif
 */
export async function isHariLiburDB(date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const libur = await prisma.hariLibur.findFirst({
        where: {
            tanggal: { gte: start, lte: end },
            tahun_ajaran: { aktif: true },
        },
        select: { keterangan: true },
    });

    return libur;
}

/**
 * Cek apakah tanggal adalah libur (weekend ATAU hari libur DB)
 * @returns {object|null} — { isLibur: true, alasan: "..." } atau null
 */
export async function cekHariLibur(date) {
    // 1. Cek weekend
    if (isWeekend(date)) {
        return {
            isLibur: true,
            alasan: `Hari ${getNamaHari(date)} (akhir pekan)`,
        };
    }

    // 2. Cek hari libur dari database
    const libur = await isHariLiburDB(date);
    if (libur) {
        return {
            isLibur: true,
            alasan: `Hari Libur: ${libur.keterangan}`,
        };
    }

    return null;
}
