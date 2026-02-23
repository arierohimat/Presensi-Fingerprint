import { handleDashboardStats } from "@/services/dashboard.service";

export async function GET(request) {
  return handleDashboardStats(request);
}
