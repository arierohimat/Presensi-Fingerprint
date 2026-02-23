import { generatePresensiExcel } from "@/services/export.service";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const filters = Object.fromEntries(searchParams.entries());
  const buffer = await generatePresensiExcel(filters);
  return new NextResponse(buffer);
}
