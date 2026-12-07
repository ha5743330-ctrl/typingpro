import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { apiAdmin } from "@/lib/auth";

// Change a user's role (admin <-> user). Admin cannot change their own role.
export async function PUT(req, { params }) {
  const me = await apiAdmin();
  if (!me) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { role } = await req.json().catch(() => ({}));
  if (!["user", "admin"].includes(role)) return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  if (params.id === me.id) return NextResponse.json({ error: "Apna role khud nahi badal sakte" }, { status: 400 });
  await sql`update typingpro.users set role = ${role} where id = ${params.id}`.catch(() => null);
  return NextResponse.json({ ok: true });
}

// ?what=results clears a user's results (e.g. a cheated score); otherwise deletes the user
export async function DELETE(req, { params }) {
  const me = await apiAdmin();
  if (!me) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (params.id === me.id) return NextResponse.json({ error: "Apna account yahan se delete nahi ho sakta" }, { status: 400 });
  const what = new URL(req.url).searchParams.get("what");
  if (what === "results") await sql`delete from typingpro.results where user_id = ${params.id}`.catch(() => null);
  else await sql`delete from typingpro.users where id = ${params.id}`.catch(() => null);
  return NextResponse.json({ ok: true });
}
