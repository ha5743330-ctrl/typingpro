import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";

const LEVELS = ["vocab", "official"];

function clean(b) {
  const title = String(b.title || "").trim().slice(0, 80);
  const body = String(b.body || "").replace(/\s+/g, " ").trim().slice(0, 5000);
  const level = LEVELS.includes(b.level) ? b.level : null;
  if (title.length < 2 || body.length < 40 || !level) return null;
  return { title, body, level, active: b.active !== false };
}

export async function GET() {
  if (!(await apiAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const passages = await sql`select * from typingpro.passages order by created_at desc`;
  return NextResponse.json({ passages });
}

export async function POST(req) {
  if (!(await apiAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const d = clean(await req.json().catch(() => ({})));
  if (!d) return NextResponse.json({ error: "Title (2+), level aur body (40+ characters) zaroori hain" }, { status: 400 });
  const [passage] = await sql`
    insert into typingpro.passages (title, body, level, active)
    values (${d.title}, ${d.body}, ${d.level}, ${d.active}) returning *`;
  return NextResponse.json({ passage });
}
