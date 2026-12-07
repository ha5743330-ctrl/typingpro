import Link from "next/link";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Typing leaderboard",
  description: "Compare verified typing speeds and compete with typists across one-, three-, five- and ten-minute tests.",
  alternates: { canonical: "/leaderboard" },
};

const DURS = [60, 180, 300, 600];
const RANGES = { all: null, month: 30, week: 7 };

export default async function Leaderboard({ searchParams }) {
  const d = DURS.includes(Number(searchParams.d)) ? Number(searchParams.d) : 300;
  const range = RANGES[searchParams.r] !== undefined ? searchParams.r : "all";
  const since = RANGES[range] ? new Date(Date.now() - RANGES[range] * 864e5) : undefined;
  const me = await getSession();

  const best = await sql`
    select r.user_id, u.name, max(r.net_wpm) as best, count(*)::int as tests
    from typingpro.results r join typingpro.users u on u.id = r.user_id
    where r.duration = ${d} and r.accuracy >= 90 ${since ? sql`and r.created_at >= ${since}` : sql``}
    group by r.user_id, u.name
    order by best desc
    limit 50`;
  const q = (o) => `/leaderboard?d=${o.d ?? d}&r=${o.r ?? range}`;

  return (
    <section className="band">
      <div className="wrap">
        <h1>Leaderboard</h1>
        <p>Best net WPM per typist. Only results with 90% accuracy or more are counted.</p>
        <div className="tabs">
          {DURS.map((x) => <Link key={x} className={x === d ? "on" : ""} href={q({ d: x })}>{x / 60} min</Link>)}
        </div>
        <div className="tabs">
          {Object.keys(RANGES).map((x) => <Link key={x} className={x === range ? "on" : ""} href={q({ r: x })}>{x === "all" ? "All time" : x === "month" ? "Last 30 days" : "Last 7 days"}</Link>)}
        </div>
        {best.length === 0 ? (
          <p className="card">No results yet for this test length. <Link href="/test">Be the first</Link>.</p>
        ) : (
          <div className="scroll">
            <table>
              <thead><tr><th className="n">#</th><th>Typist</th><th className="n">Best net WPM</th><th className="n">Tests</th></tr></thead>
              <tbody>
                {best.map((b, i) => (
                  <tr key={b.userId} style={me?.id === b.userId ? { background: "var(--soft)", fontWeight: 600 } : undefined}>
                    <td className="n">{i + 1}</td>
                    <td>{b.name}{me?.id === b.userId && " (you)"}</td>
                    <td className="n">{Math.round(b.best)}</td>
                    <td className="n">{b.tests}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
