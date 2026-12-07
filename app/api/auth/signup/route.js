import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req) {
  const { name, email, password } = await req.json().catch(() => ({}));
  const n = String(name || "").trim().slice(0, 40);
  const e = String(email || "").trim().toLowerCase();
  const p = String(password || "");
  if (n.length < 2) return NextResponse.json({ error: "Naam kam az kam 2 harf ka ho" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return NextResponse.json({ error: "Email sahi nahi hai" }, { status: 400 });
  if (p.length < 8) return NextResponse.json({ error: "Password kam az kam 8 characters ka ho" }, { status: 400 });

  const [exists] = await sql`select 1 from typingpro.users where email = ${e}`;
  if (exists) return NextResponse.json({ error: "Is email se account pehle se bana hua hai" }, { status: 409 });

  // The account whose email matches ADMIN_EMAIL becomes admin on sign-up
  const role = e && e === String(process.env.ADMIN_EMAIL || "").trim().toLowerCase() ? "admin" : "user";
  const passwordHash = await bcrypt.hash(p, 10);
  const [user] = await sql`
    insert into typingpro.users (name, email, password_hash, role)
    values (${n}, ${e}, ${passwordHash}, ${role})
    returning id, name, role`;
  await createSession(user);
  return NextResponse.json({ ok: true, role });
}
