import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(req) {
  const { name, email, body } = await req.json().catch(() => ({}));
  const n = String(name || "").trim().slice(0, 60);
  const e = String(email || "").trim().slice(0, 120);
  const m = String(body || "").trim().slice(0, 3000);
  if (n.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || m.length < 5) {
    return NextResponse.json({ error: "Naam, sahi email aur message likhein" }, { status: 400 });
  }
  await sql`insert into typingpro.messages (name, email, body) values (${n}, ${e}, ${m})`;
  return NextResponse.json({ ok: true });
}
