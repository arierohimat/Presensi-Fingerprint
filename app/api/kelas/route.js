import { handleGetKelas, handleCreateKelas } from "@/services/kelas.service";

export async function GET(request) {
  return handleGetKelas(request);
}

export async function POST(request) {
  return handleCreateKelas(request);
}
