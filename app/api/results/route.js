import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

const DURATIONS = [60, 180, 300, 600];
const LEVELS = ["signs", "vocab", "nonsense", "official", "records", "mix"];
const num = (v, min, max) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};

export async function POST(req) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const b = await req.json().catch(() => ({}));

  const duration = Number(b.duration);
  const netWpm = num(b.netWpm, 0, 250);
  const grossWpm = num(b.grossWpm, 0, 300);
  const accuracy = num(b.accuracy, 0, 100);
  const wrongWords = num(b.wrongWords, 0, 10000);
  const chars = num(b.chars, 0, 100000);
  const elapsed = num(b.elapsed, 5, duration + 2); // seconds actually used
  const bad = () => NextResponse.json({ error: "Invalid result" }, { status: 400 });
  if (!DURATIONS.includes(duration) || !LEVELS.includes(b.level) ||
      [netWpm, grossWpm, accuracy, wrongWords, chars, elapsed].includes(null) || netWpm > grossWpm + 0.5) {
    return bad();
  }
  // Sanity check: gross WPM must match characters typed in the time used
  if (Math.abs(chars / 5 / (elapsed / 60) - grossWpm) > 2) return bad();

  const [r] = await sql`
    insert into typingpro.results (user_id, duration, level, strict, net_wpm, gross_wpm, accuracy, wrong_words, chars)
    values (${user.id}, ${duration}, ${b.level}, ${!!b.strict}, ${netWpm}, ${grossWpm}, ${accuracy}, ${Math.round(wrongWords)}, ${Math.round(chars)})
    returning id`;
  return NextResponse.json({ ok: true, id: r.id });
}
