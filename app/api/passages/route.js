import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

// Public: active passages for the test
export async function GET() {
  const passages = await sql`select body, level from typingpro.passages where active`;
  return NextResponse.json({ passages });
}
