// ============================================
// LAYANAN PERANGKAT - Logika Bisnis Manajemen Perangkat
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse, logActivity } from "./response.service";

export async function handleGetPerangkat(request) {
  const { authorized } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const perangkat = await prisma.perangkat.findMany({
      orderBy: { created_at: "desc" },
    });

    return jsonResponse({ success: true, data: perangkat });
  } catch (error) {
    return errorResponse("Error fetching perangkat", 500);
  }
}

export async function handleCreatePerangkat(request) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    const perangkat = await prisma.perangkat.create({ data });

    await logActivity(
      user.id,
      "TAMBAH_PERANGKAT",
      { perangkat_id: perangkat.id_perangkat },
      request,
    );

    return jsonResponse({ success: true, data: perangkat }, 201);
  } catch (error) {
    return errorResponse("Error creating perangkat", 500);
  }
}

export async function handleUpdatePerangkat(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const data = await request.json();

    const perangkat = await prisma.perangkat.update({
      where: { id_perangkat: id },
      data,
    });

    await logActivity(
      user.id,
      "EDIT_PERANGKAT",
      { perangkat_id: perangkat.id_perangkat },
      request,
    );

    return jsonResponse({ success: true, data: perangkat });
  } catch (error) {
    return errorResponse("Error updating perangkat", 500);
  }
}

export async function handleDeletePerangkat(request, id) {
  const { authorized, user } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    // Cek apakah ada presensi yang terkait
    const presensiCount = await prisma.presensi.count({
      where: { id_perangkat: id },
    });

    if (presensiCount > 0) {
      return errorResponse(
        `Tidak bisa dihapus, perangkat ini memiliki ${presensiCount} data presensi terkait. Nonaktifkan saja.`,
        409,
      );
    }

    await prisma.perangkat.delete({
      where: { id_perangkat: id },
    });

    await logActivity(
      user.id,
      "HAPUS_PERANGKAT",
      { perangkat_id: id },
      request,
    );

    return jsonResponse({ success: true, message: "Perangkat berhasil dihapus" });
  } catch (error) {
    return errorResponse("Error deleting perangkat", 500);
  }
}
