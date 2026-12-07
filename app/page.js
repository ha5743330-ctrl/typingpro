import Link from "next/link";
import { sql } from "@/lib/db";
import PracticeDashboard from "@/components/PracticeDashboard";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  let communityStats = null;
  try {
    [communityStats] = await sql`select (select count(*) from typingpro.users)::int as users, (select count(*) from typingpro.results)::int as tests`;
  } catch (error) {
    console.error("Could not load community statistics for the home page.", error);
  }
  return (
    <>
      <section className="band top">
        <div className="wrap" style={{ display: "grid", gap: 24 }}>
          <h1>Pass your data entry typing test, even when the words are hard</h1>
          <p className="lead" style={{ fontSize: 18 }}>
            Real tests use long, unfamiliar words, brackets, semicolons, CNICs and amounts. Practise exactly that,
            scored the TypingMaster way, with wrong words turning red like the exam software.
          </p>
          <div className="row">
            <Link className="btn" href="/test">Start a 5-minute test</Link>
            <Link className="btn ghost" href="/signup">Create free account</Link>
          </div>
          {communityStats ? (
            <div className="meters" style={{ maxWidth: 520, gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}>
              <div className="m"><b>{communityStats.users}</b><span>Registered typists</span></div>
              <div className="m"><b>{communityStats.tests}</b><span>Tests taken</span></div>
            </div>
          ) : <p className="note" role="status">Community statistics are temporarily unavailable.</p>}
        </div>
      </section>

      <PracticeDashboard />

      <section className="band">
        <div className="wrap">
          <h2>Built for government and office typing tests</h2>
          <div className="feat" style={{ marginTop: 20 }}>
            <div><h3>Hardest + signs</h3><p>Words like otorhinolaryngologists and hypothecation, wrapped in ( ) [ ] ; : - / &quot; marks.</p></div>
            <div><h3>Nonsense words</h3><p>Made-up words force letter-by-letter typing, the skill you need for words you don&apos;t know.</p></div>
            <div><h3>Official text</h3><p>Invoices, CNICs, Rs. amounts, dates and reference numbers like real data entry forms.</p></div>
            <div><h3>Real exam view</h3><p>No live highlighting; a word turns red only after you type it wrong. Optional no-backspace mode.</p></div>
            <div><h3>Your progress</h3><p>Every result saved with a progress chart, so you can see your speed climb week by week.</p></div>
            <div><h3>Leaderboard</h3><p>Compete with other typists by test length. Only results with 90%+ accuracy count.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
