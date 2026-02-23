import { handleGetProfile } from "@/services/auth.service";

export async function GET(request) {
  return handleGetProfile(request);
}
