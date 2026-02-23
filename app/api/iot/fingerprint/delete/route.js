import { handleGetFingerprintDelete } from "@/services/fingerprint.service";
// atau dari "@/services/iot.service" tergantung Anda taruh di mana

export async function GET(request) {
  return handleGetFingerprintDelete(request);
}
