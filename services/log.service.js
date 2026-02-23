// ============================================
// LAYANAN LOG - Logika Bisnis Log Aktivitas
// ============================================

import prisma from "@/lib/prisma";
import { authorize } from "@/lib/auth";
import { jsonResponse, errorResponse } from "./response.service";

export async function handleGetLogAktivitas(request) {
  const { authorized } = authorize(["ADMIN"])(request);
  if (!authorized) return errorResponse("Unauthorized", 401);

  try {
    const logs = await prisma.logAktivitas.findMany({
      include: {
        pengguna: {
          select: {
            nama: true,
            email: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
      take: 100, // Limit to 100 recent logs
    });

    return jsonResponse({ success: true, data: logs });
  } catch (error) {
    return errorResponse("Error fetching log aktivitas", 500);
  }
}
