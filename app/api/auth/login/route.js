import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json().catch(() => ({}));
  const e = String(email || "").trim().toLowerCase();
  const [user] = await sql`select id, name, role, password_hash from typingpro.users where email = ${e}`;
  const ok = user && (await bcrypt.compare(String(password || ""), user.passwordHash));
  if (!ok) return NextResponse.json({ error: "Email ya password ghalat hai" }, { status: 401 });
  await createSession(user);
  return NextResponse.json({ ok: true, role: user.role });
}
