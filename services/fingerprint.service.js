// ============================================
// LAYANAN IOT - DELETE FINGERPRINT QUEUE
// ============================================

import prisma from "@/lib/prisma";
import { jsonResponse, errorResponse } from "./response.service";

export async function handleGetFingerprintDelete(request) {
  try {
    const item = await prisma.fingerprintDeleteQueue.findFirst({
      where: { status: "PENDING" },
      orderBy: { created_at: "asc" },
    });

    if (!item) {
      return jsonResponse({ success: false });
    }

    // ⚠️ JANGAN DONE — TUNGGU ACK
    await prisma.fingerprintDeleteQueue.update({
      where: { id: item.id },
      data: { status: "SENT" },
    });

    return jsonResponse({
      success: true,
      delete_id: item.id,
      template_id: item.template_id,
    });
  } catch (err) {
    console.error("Fingerprint delete error:", err);
    return errorResponse("Server error", 500);
  }
}
