import { handleFingerprintDeleteAck } from "@/services/iot.service";

export async function POST(request) {
    return handleFingerprintDeleteAck(request);
}
