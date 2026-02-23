// ============================================
// LAYANAN PENGGUNA - Logika Bisnis Manajemen Pengguna
// ============================================

import prisma from "@/lib/prisma";
import { hashPassword, authorize } from "@/lib/auth";
import { jsonResponse, errorResponse, logActivity } from "./response.service";

export async function handleGetPengguna(request) {
  const { authorized } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const url = new URL(request.url);
    const aktifParam = url.searchParams.get("aktif");

    const where = {};
    if (aktifParam === "true") where.aktif = true;
    else if (aktifParam === "false") where.aktif = false;

    const pengguna = await prisma.pengguna.findMany({
      where,
      select: {
        id: true,
        nama: true,
        email: true,
        peran: true,
        no_telepon: true,
        aktif: true,
        created_at: true,
      },
      orderBy: { nama: "asc" },
    });

    return jsonResponse({ success: true, data: pengguna });
  } catch (error) {
    console.error("Fetch pengguna error:", error);
    return errorResponse("Error fetching pengguna", 500);
  }
}

export async function handleCreatePengguna(request) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    // Hash password
    if (data.password) {
      data.password = await hashPassword(data.password);
    }

    const pengguna = await prisma.pengguna.create({ data });

    await logActivity(
      user.id,
      "TAMBAH_PENGGUNA",
      { pengguna_id: pengguna.id, email: pengguna.email },
      request,
    );

    return jsonResponse({ success: true, data: pengguna }, 201);
  } catch (error) {
    return errorResponse("Error creating pengguna", 500);
  }
}

export async function handleUpdatePengguna(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    // Hash password jika diubah
    if (data.password && data.password.trim() !== "") {
      data.password = await hashPassword(data.password);
    } else {
      delete data.password; // Jangan update password jika kosong
    }

    const pengguna = await prisma.pengguna.update({
      where: { id },
      data,
      select: {
        id: true,
        nama: true,
        email: true,
        peran: true,
        no_telepon: true,
        aktif: true,
      },
    });

    await logActivity(
      user.id,
      "EDIT_PENGGUNA",
      { pengguna_id: pengguna.id, email: pengguna.email },
      request,
    );

    return jsonResponse({ success: true, data: pengguna });
  } catch (error) {
    return errorResponse("Error updating pengguna", 500);
  }
}

export async function handleDeletePengguna(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    // Jangan izinkan hapus diri sendiri
    if (id === user.id) {
      return errorResponse("Tidak bisa menghapus akun sendiri", 409);
    }

    // Soft delete — nonaktifkan saja karena ada relasi log_aktivitas
    const pengguna = await prisma.pengguna.update({
      where: { id },
      data: { aktif: false },
    });

    await logActivity(
      user.id,
      "HAPUS_PENGGUNA",
      { pengguna_id: pengguna.id, email: pengguna.email },
      request,
    );

    return jsonResponse({ success: true, message: "Pengguna dinonaktifkan" });
  } catch (error) {
    return errorResponse("Error deleting pengguna", 500);
  }
}
