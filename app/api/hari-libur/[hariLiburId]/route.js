import { handleDeleteHariLibur } from "@/services/tahun-ajaran.service";

export async function DELETE(request, { params }) {
    return handleDeleteHariLibur(request, params.hariLiburId);
}
