import { handleUpdatePerangkat, handleDeletePerangkat } from "@/services/perangkat.service";

export async function PUT(request, { params }) {
  return handleUpdatePerangkat(request, params.id);
}

export async function DELETE(request, { params }) {
  return handleDeletePerangkat(request, params.id);
}
