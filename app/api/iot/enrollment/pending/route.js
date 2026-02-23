import { handleIoTPendingEnrollment } from "@/lib/enrollment-iot";

export async function GET(request) {
  return handleIoTPendingEnrollment(request);
}
