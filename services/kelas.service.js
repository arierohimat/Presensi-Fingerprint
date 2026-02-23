// ============================================
// LAYANAN KELAS - Logika Bisnis Manajemen Kelas
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse, logActivity } from "./response.service";

/* ======================================================
   GET KELAS (HANYA YANG AKTIF)
====================================================== */
export async function handleGetKelas(request) {
  const { authorized } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const kelas = await prisma.kelas.findMany({
      where: { aktif: true },
      include: {
        guru: {
          select: { nama: true },
        },
        wali_kelas: {
          select: { nama: true },
        },
        tahun_ajaran: {
          select: { nama: true },
        },
        _count: {
          select: { siswa: true },
        },
      },
      orderBy: [{ tingkat: "asc" }, { nama_kelas: "asc" }],
    });

    return jsonResponse({
      success: true,
      data: kelas,
    });
  } catch (error) {
    console.error("GET KELAS ERROR:", error);
    return errorResponse("Error fetching kelas", 500);
  }
}

/* ======================================================
   CREATE KELAS
====================================================== */
export async function handleCreateKelas(request) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    if (!data.nama_kelas || !data.tingkat) {
      return errorResponse("Nama kelas dan tingkat wajib diisi", 400);
    }

    // 🔍 Resolve id_tahun_ajaran: bisa dari frontend langsung atau dari nama
    let id_tahun_ajaran = data.id_tahun_ajaran;

    if (!id_tahun_ajaran) {
      const tahunAjaranNama = data.tahun_ajaran || "2024/2025";

      // Cari berdasarkan nama, atau buat baru jika belum ada
      let tahunAjaran = await prisma.tahunAjaran.findUnique({
        where: { nama: tahunAjaranNama },
      });

      if (!tahunAjaran) {
        // Auto-create tahun ajaran
        const [awal, akhir] = tahunAjaranNama.split("/");
        tahunAjaran = await prisma.tahunAjaran.create({
          data: {
            nama: tahunAjaranNama,
            tanggal_mulai: new Date(`${awal}-07-01`),
            tanggal_selesai: new Date(`${akhir}-06-30`),
            aktif: true,
          },
        });
      }

      id_tahun_ajaran = tahunAjaran.id;
    }

    // 🔍 cek apakah kelas sudah ada (aktif / nonaktif)
    const existing = await prisma.kelas.findUnique({
      where: {
        nama_kelas_id_tahun_ajaran: {
          nama_kelas: data.nama_kelas,
          id_tahun_ajaran,
        },
      },
    });

    // ♻️ jika ada tapi nonaktif → aktifkan kembali
    if (existing && !existing.aktif) {
      const kelas = await prisma.kelas.update({
        where: { id: existing.id },
        data: {
          tingkat: parseInt(data.tingkat) || existing.tingkat,
          id_guru: data.id_guru || existing.id_guru,
          id_wali_kelas: data.id_wali_kelas || existing.id_wali_kelas,
          aktif: true,
        },
      });

      await logActivity(
        user.id,
        "RESTORE_KELAS",
        { kelas_id: kelas.id, nama_kelas: kelas.nama_kelas },
        request,
      );

      return jsonResponse({
        success: true,
        data: kelas,
        message: "Kelas diaktifkan kembali",
      });
    }

    // ❌ jika sudah aktif → tolak
    if (existing && existing.aktif) {
      return errorResponse("Nama kelas sudah digunakan pada tahun ajaran ini");
    }

    // ✅ benar-benar baru
    const kelas = await prisma.kelas.create({
      data: {
        nama_kelas: data.nama_kelas,
        tingkat: parseInt(data.tingkat),
        id_tahun_ajaran,
        id_guru: data.id_guru || null,
        id_wali_kelas: data.id_wali_kelas || null,
      },
    });

    await logActivity(
      user.id,
      "TAMBAH_KELAS",
      { kelas_id: kelas.id, nama_kelas: kelas.nama_kelas },
      request,
    );

    return jsonResponse({ success: true, data: kelas }, 201);
  } catch (error) {
    console.error("CREATE KELAS ERROR:", error);
    return errorResponse("Error creating kelas", 500);
  }
}

/* ======================================================
   GET KELAS BY ID (DETAIL)
====================================================== */
export async function handleGetKelasById(request, id) {
  const { authorized } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  const kelas = await prisma.kelas.findFirst({
    where: { id, aktif: true },
    include: {
      guru: { select: { nama: true } },
      wali_kelas: { select: { nama: true } },
      siswa: {
        where: { aktif: true },
        select: {
          id: true,
          nama: true,
          jenis_kelamin: true,
          fingerprint_id: true,
        },
        orderBy: { nama: "asc" },
      },
    },
  });

  if (!kelas) {
    return errorResponse("Kelas tidak ditemukan", 404);
  }

  return jsonResponse({ success: true, data: kelas });
}

/* ======================================================
   UPDATE / EDIT KELAS
====================================================== */
export async function handleUpdateKelas(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    // Hanya ambil field yang valid untuk model Kelas
    const updateData = {};
    if (data.nama_kelas !== undefined) updateData.nama_kelas = data.nama_kelas;
    if (data.tingkat !== undefined) updateData.tingkat = parseInt(data.tingkat);
    if (data.id_tahun_ajaran !== undefined) updateData.id_tahun_ajaran = data.id_tahun_ajaran;
    if (data.id_guru !== undefined) updateData.id_guru = data.id_guru || null;
    if (data.id_wali_kelas !== undefined) updateData.id_wali_kelas = data.id_wali_kelas || null;
    if (data.aktif !== undefined) updateData.aktif = data.aktif;

    // Resolve tahun_ajaran nama → id jika dikirim sebagai string nama
    if (data.tahun_ajaran && !data.id_tahun_ajaran) {
      const tahunAjaran = await prisma.tahunAjaran.findUnique({
        where: { nama: data.tahun_ajaran },
      });
      if (tahunAjaran) {
        updateData.id_tahun_ajaran = tahunAjaran.id;
      }
    }

    const kelas = await prisma.kelas.update({
      where: { id },
      data: updateData,
    });

    await logActivity(
      user.id,
      "EDIT_KELAS",
      {
        kelas_id: kelas.id,
        nama_kelas: kelas.nama_kelas,
      },
      request,
    );

    return jsonResponse({
      success: true,
      data: kelas,
    });
  } catch (error) {
    console.error("UPDATE KELAS ERROR:", error);
    return errorResponse("Error updating kelas", 500);
  }
}

/* ======================================================
   DELETE KELAS (SOFT DELETE + VALIDASI SISWA)
====================================================== */
export async function handleDeleteKelas(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    // 🔒 CEK: masih ada siswa aktif?
    const siswaAktif = await prisma.siswa.count({
      where: {
        id_kelas: id,
        aktif: true,
      },
    });

    if (siswaAktif > 0) {
      return errorResponse(
        "Tidak dapat menghapus kelas yang masih memiliki siswa aktif",
        400,
      );
    }

    // ✅ SOFT DELETE
    const kelas = await prisma.kelas.update({
      where: { id },
      data: { aktif: false },
    });

    await logActivity(
      user.id,
      "HAPUS_KELAS",
      {
        kelas_id: kelas.id,
        nama_kelas: kelas.nama_kelas,
      },
      request,
    );

    return jsonResponse({
      success: true,
      message: "Kelas berhasil dinonaktifkan",
    });
  } catch (error) {
    console.error("DELETE KELAS ERROR:", error);
    return errorResponse("Error deleting kelas", 500);
  }
}
