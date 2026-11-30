import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "GND scan frontend API",
    message: "Sandbox fallback routes live under /api/gnd/*",
  });
}
