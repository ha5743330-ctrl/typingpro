import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";

export async function PUT(req, { params }) {
  if (!(await apiAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const data = {};
  if (typeof b.title === "string" && b.title.trim().length >= 2) data.title = b.title.trim().slice(0, 80);
  if (typeof b.body === "string" && b.body.trim().length >= 40) data.body = b.body.replace(/\s+/g, " ").trim().slice(0, 5000);
  if (["vocab", "official"].includes(b.level)) data.level = b.level;
  if (typeof b.active === "boolean") data.active = b.active;
  const cols = Object.keys(data);
  if (!cols.length) return NextResponse.json({ error: "Kuch change nahi bheja" }, { status: 400 });
  try {
    const [passage] = await sql`update typingpro.passages set ${sql(data, cols)} where id = ${params.id} returning *`;
    if (!passage) return NextResponse.json({ error: "Passage nahi mila" }, { status: 404 });
    return NextResponse.json({ passage });
  } catch {
    return NextResponse.json({ error: "Passage nahi mila" }, { status: 404 });
  }
}

export async function DELETE(_req, { params }) {
  if (!(await apiAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await sql`delete from typingpro.passages where id = ${params.id}`.catch(() => null);
  return NextResponse.json({ ok: true });
}
