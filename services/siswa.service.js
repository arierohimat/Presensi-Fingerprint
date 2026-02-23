// ============================================
// LAYANAN SISWA - Logika Bisnis Manajemen Siswa
// (FSM + IOT SAFE)
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse, logActivity } from "./response.service";

/* ======================================================
   GET SISWA (HANYA AKTIF)
====================================================== */
export async function handleGetSiswa(request) {
  const { authorized } = authorize(["ADMIN", "GURU", "WALI_KELAS"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const url = new URL(request.url);
    const aktifParam = url.searchParams.get("aktif");

    const where = {};
    if (aktifParam === "true") where.aktif = true;
    else if (aktifParam === "false") where.aktif = false;
    // else: semua (tidak ada filter)

    const siswa = await prisma.siswa.findMany({
      where,
      include: {
        kelas: {
          select: {
            nama_kelas: true,
            tingkat: true,
            tahun_ajaran: { select: { nama: true } }
          },
        },
      },
      orderBy: { nama: "asc" },
    });

    return jsonResponse({ success: true, data: siswa });
  } catch (error) {
    return errorResponse("Error fetching siswa", 500);
  }
}

/* ======================================================
   CREATE SISWA (TANPA FINGERPRINT PALSU)
====================================================== */
export async function handleCreateSiswa(request) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    if (!data.nama || !data.id_kelas) {
      return errorResponse("Nama dan Kelas harus diisi");
    }

    // ❌ JANGAN buat fingerprint_id palsu
    const siswa = await prisma.siswa.create({
      data: {
        nama: data.nama,
        id_kelas: data.id_kelas,
        no_telepon_ortu: data.no_telepon_ortu,
        jenis_kelamin: data.jenis_kelamin,
        alamat: data.alamat,
        aktif: true,
        fingerprint_id: null,
        fingerprint_status: "BELUM_DAFTAR",
      },
    });

    await logActivity(
      user.id,
      "TAMBAH_SISWA",
      { siswa_id: siswa.id, nama: siswa.nama },
      request,
    );

    return jsonResponse({ success: true, data: siswa }, 201);
  } catch (error) {
    console.error("Create siswa error:", error);
    return errorResponse("Error creating siswa", 500);
  }
}

/* ======================================================
   UPDATE SISWA (DATA UMUM SAJA)
====================================================== */
export async function handleUpdateSiswa(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    // ❌ Jangan izinkan update fingerprint manual
    delete data.fingerprint_id;
    delete data.fingerprint_status;

    const siswa = await prisma.siswa.update({
      where: { id },
      data,
    });

    await logActivity(
      user.id,
      "EDIT_SISWA",
      { siswa_id: siswa.id, nama: siswa.nama },
      request,
    );

    return jsonResponse({ success: true, data: siswa });
  } catch (error) {
    return errorResponse("Error updating siswa", 500);
  }
}

/* ======================================================
   DELETE SISWA
   (NONAKTIF + REVOKE + DELETE QUEUE)
====================================================== */
export async function handleDeleteSiswa(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const siswa = await prisma.siswa.findUnique({
      where: { id },
    });

    if (!siswa) {
      return errorResponse("Siswa tidak ditemukan", 404);
    }

    if (!siswa.aktif) {
      return errorResponse("Siswa sudah nonaktif", 409);
    }

    const tasks = [];

    // 1️⃣ NONAKTIF + REVOKE FSM
    tasks.push(
      prisma.siswa.update({
        where: { id },
        data: {
          aktif: false,
          fingerprint_status:
            siswa.fingerprint_status === "TERDAFTAR"
              ? "DICABUT"
              : siswa.fingerprint_status,
        },
      }),
    );

    // 2️⃣ JIKA ADA FINGERPRINT AKTIF → QUEUE DELETE
    if (siswa.fingerprint_id && siswa.fingerprint_status === "TERDAFTAR") {
      const templateId = siswa.fingerprint_id;

      tasks.push(
        prisma.fingerprintDeleteQueue.create({
          data: {
            template_id: templateId,
            id_siswa: id,
            status: "PENDING",
          },
        }),
      );
    }

    await prisma.$transaction(tasks);

    await logActivity(
      user.id,
      "HAPUS_SISWA",
      { siswa_id: siswa.id, nama: siswa.nama },
      request,
    );

    return jsonResponse({
      success: true,
      message:
        "Siswa dinonaktifkan. Fingerprint (jika ada) dijadwalkan dihapus.",
    });
  } catch (error) {
    console.error("Delete siswa error:", error);
    return errorResponse("Error deleting siswa", 500);
  }
}
