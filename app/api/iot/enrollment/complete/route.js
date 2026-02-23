import { handleIoTCompleteEnrollment } from "@/lib/enrollment-iot";

export async function POST(request) {
  return handleIoTCompleteEnrollment(request);
}
