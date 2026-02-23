import { handleStartEnrollment } from "@/lib/enrollment";

export async function POST(request) {
  return handleStartEnrollment(request);
}
