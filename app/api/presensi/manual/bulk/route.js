import { handleBulkPresensiManual } from "@/services/presensi-manual.service";

export async function POST(request) {
    return handleBulkPresensiManual(request);
}
