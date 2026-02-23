import { handleGetPresensi } from "@/services/presensi.service";

export async function GET(request) {
  return handleGetPresensi(request);
}
