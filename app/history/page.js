import Link from "next/link";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { LEVELS } from "@/lib/typing";

export const dynamic = "force-dynamic";
export const metadata = { title: "My progress", robots: { index: false, follow: false } };

const levelName = Object.fromEntries(LEVELS.map((l) => [l.id, l.label.split(" (")[0]]));
const fmtDate = (d) => new Intl.DateTimeFormat("en-PK", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" }).format(d);

function Chart({ rows }) {
  // rows oldest -> newest; drawn as an SVG polyline with a viewBox, scales to width
  if (rows.length < 2) return <p className="note">Take at least two tests to see your progress line.</p>;
  const W = 600, H = 200, pad = 28;
  const max = Math.max(20, ...rows.map((r) => r.netWpm)) * 1.1;
  const x = (i) => pad + (i / (rows.length - 1)) * (W - pad * 2);
  const y = (v) => H - pad - (v / max) * (H - pad * 2);
  const pts = rows.map((r, i) => `${x(i).toFixed(1)},${y(r.netWpm).toFixed(1)}`).join(" ");
  const ticks = [0, Math.round(max / 2), Math.round(max)];
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Net WPM over your recent tests">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad} x2={W - pad} y1={y(t)} y2={y(t)} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
          <text x={2} y={y(t) + 4} fontSize="11" fill="var(--mute)">{t}</text>
        </g>
      ))}
      <polyline points={pts} fill="none" stroke="var(--org)" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export default async function History() {
  const user = await requireUser("/history");
  const results = await sql`select * from typingpro.results where user_id = ${user.id} order by created_at desc limit 100`;
  const best = results.reduce((m, r) => Math.max(m, r.netWpm), 0);
  const last10 = results.slice(0, 10);
  const avg = last10.length ? last10.reduce((s, r) => s + r.netWpm, 0) / last10.length : 0;
  const avgAcc = last10.length ? last10.reduce((s, r) => s + r.accuracy, 0) / last10.length : 0;

  return (
    <section className="band">
      <div className="wrap">
        <h1>{user.name}&apos;s progress</h1>
        {results.length === 0 ? (
          <p className="card">No tests yet. <Link href="/test">Take your first test</Link> and it will appear here.</p>
        ) : (
          <>
            <div className="meters" style={{ marginBottom: 20 }}>
              <div className="m hot"><b>{Math.round(best)}</b><span>Best net WPM</span></div>
              <div className="m"><b>{Math.round(avg)}</b><span>Average, last 10</span></div>
              <div className="m"><b>{Math.round(avgAcc)}%</b><span>Accuracy, last 10</span></div>
              <div className="m"><b>{results.length}</b><span>Tests taken</span></div>
            </div>
            <h3>Net WPM, last {Math.min(30, results.length)} tests</h3>
            <Chart rows={[...results].slice(0, 30).reverse()} />
            <h3>All results</h3>
            <div className="scroll">
              <table>
                <thead><tr><th>When</th><th>Level</th><th className="n">Time</th><th className="n">Net WPM</th><th className="n">Gross</th><th className="n">Accuracy</th><th className="n">Wrong words</th></tr></thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td>{fmtDate(r.createdAt)}</td>
                      <td>{levelName[r.level] || r.level}{r.strict && <> <span className="pill">no backspace</span></>}</td>
                      <td className="n">{r.duration / 60} min</td>
                      <td className="n"><b>{Math.round(r.netWpm)}</b></td>
                      <td className="n">{Math.round(r.grossWpm)}</td>
                      <td className="n">{Math.round(r.accuracy)}%</td>
                      <td className="n">{r.wrongWords}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
