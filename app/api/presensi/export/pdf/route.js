import { generatePresensiPDF } from "@/services/export.service";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = Object.fromEntries(searchParams.entries());
    const buffer = await generatePresensiPDF(filters);
    return new NextResponse(buffer);
  } catch (error) {
    console.error("PDF Export Route Error:", error);
    return new NextResponse(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
