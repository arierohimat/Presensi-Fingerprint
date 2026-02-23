import {
  handleGetPengguna,
  handleCreatePengguna,
} from "@/services/pengguna.service";

export async function GET(request) {
  return handleGetPengguna(request);
}

export async function POST(request) {
  return handleCreatePengguna(request);
}
