import { handleGetSiswa, handleCreateSiswa } from "@/services/siswa.service";

export async function GET(request) {
  return handleGetSiswa(request);
}

export async function POST(request) {
  return handleCreateSiswa(request);
}
