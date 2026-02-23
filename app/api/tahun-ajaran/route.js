import {
    handleGetTahunAjaran,
    handleCreateTahunAjaran,
} from "@/services/tahun-ajaran.service";

export async function GET(request) {
    return handleGetTahunAjaran(request);
}

export async function POST(request) {
    return handleCreateTahunAjaran(request);
}
