import {
  handleGetPerangkat,
  handleCreatePerangkat,
} from "@/services/perangkat.service";

export async function GET(request) {
  return handleGetPerangkat(request);
}

export async function POST(request) {
  return handleCreatePerangkat(request);
}
