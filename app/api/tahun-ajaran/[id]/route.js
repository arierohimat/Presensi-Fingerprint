import {
    handleUpdateTahunAjaran,
    handleDeleteTahunAjaran,
} from "@/services/tahun-ajaran.service";

export async function PUT(request, { params }) {
    return handleUpdateTahunAjaran(request, params.id);
}

export async function DELETE(request, { params }) {
    return handleDeleteTahunAjaran(request, params.id);
}
