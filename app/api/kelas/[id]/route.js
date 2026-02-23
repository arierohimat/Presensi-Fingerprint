import {
  handleGetKelasById,
  handleUpdateKelas,
  handleDeleteKelas,
} from "@/services/kelas.service";

export async function GET(request, { params }) {
  return handleGetKelasById(request, params.id);
}

export async function PUT(request, { params }) {
  return handleUpdateKelas(request, params.id);
}

export async function DELETE(request, { params }) {
  return handleDeleteKelas(request, params.id);
}
