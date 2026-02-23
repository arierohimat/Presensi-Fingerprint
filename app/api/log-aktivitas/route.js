import { handleGetLogAktivitas } from "@/services/log.service";

export async function GET(request) {
  return handleGetLogAktivitas(request);
}
