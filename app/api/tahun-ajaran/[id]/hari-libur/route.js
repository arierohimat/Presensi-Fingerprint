import {
    handleGetHariLibur,
    handleCreateHariLibur,
} from "@/services/tahun-ajaran.service";

export async function GET(request, { params }) {
    return handleGetHariLibur(request, params.id);
}

export async function POST(request, { params }) {
    return handleCreateHariLibur(request, params.id);
}
