import { handleGetFingerprintDelete } from "@/services/fingerprint.service";

export async function GET(request) {
    return handleGetFingerprintDelete(request);
}
