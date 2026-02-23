import { handleIoTPresensi } from "@/services/iot.service";

export async function POST(request) {
    return handleIoTPresensi(request);
}
