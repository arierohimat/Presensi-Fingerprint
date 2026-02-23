import {
  handleUpdatePengguna,
  handleDeletePengguna,
} from "@/services/pengguna.service";

export async function PUT(request, { params }) {
  return handleUpdatePengguna(request, params.id);
}

export async function DELETE(request, { params }) {
  return handleDeletePengguna(request, params.id);
}
