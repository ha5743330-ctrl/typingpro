import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";

export async function PUT(_req, { params }) {
  if (!(await apiAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await sql`update typingpro.messages set read = true where id = ${params.id}`.catch(() => null);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req, { params }) {
  if (!(await apiAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await sql`delete from typingpro.messages where id = ${params.id}`.catch(() => null);
  return NextResponse.json({ ok: true });
}
