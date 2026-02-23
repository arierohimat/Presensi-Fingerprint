import { handleLogin } from "@/services/auth.service";

export async function POST(request) {
  return handleLogin(request);
}
