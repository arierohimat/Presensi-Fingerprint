import { handleCreatePresensiManual } from "@/services/presensi-manual.service";

export async function POST(request) {
  return handleCreatePresensiManual(request);
}
