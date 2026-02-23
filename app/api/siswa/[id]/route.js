import { handleUpdateSiswa, handleDeleteSiswa } from "@/services/siswa.service";

export async function PUT(request, { params }) {
  return handleUpdateSiswa(request, params.id);
}

export async function DELETE(request, { params }) {
  return handleDeleteSiswa(request, params.id);
}
