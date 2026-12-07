import Link from "next/link";

export const metadata = {
  title: "Typing tips and lessons",
  description: "Practical typing lessons and a four-week practice plan for accuracy, speed, difficult words, punctuation and numbers.",
  alternates: { canonical: "/tips" },
};

const LESSONS = [
  {
    h: "1. Accuracy first, then speed",
    p: "Every wrong word costs you 5 characters. At 30 WPM for 5 minutes, 15 wrong words cut your net speed from 30 to 27; 40 wrong words cut it to 22. Slow down until accuracy is above 95%, then push speed.",
  },
  {
    h: "2. Hard words: type in chunks",
    p: "Don't try to read a long word as a whole. Split it into 3–4 letter pieces: oto-rhino-laryn-gol-ogists. Type each piece while your eyes move to the next. Practise this with the Nonsense words level.",
  },
  {
    h: "3. Signs and Shift",
    p: "( ) \" : ? need Shift. Press Shift with the opposite hand: for ( on the right hand, hold left Shift. No space after ( or before ). One space after , ; : and full stops.",
  },
  {
    h: "4. Numbers without looking",
    p: "Keep fingers on the home row (ASDF JKL;) and reach up: 1-2-3-4-5 with the left hand, 6-7-8-9-0 with the right. Practise CNICs and amounts with the Official text and Random records levels.",
  },
  {
    h: "5. Never lose your place",
    p: "Exam software doesn't show a cursor on the passage. Keep your mouse pointer or a finger under the word you are typing so you never skip a line.",
  },
  {
    h: "6. In exam mode, keep moving",
    p: "If backspace is off and you make a mistake, carry on. One wrong word costs 5 characters; stopping to panic costs much more.",
  },
];

const PLAN = [
  ["Week 1", "Daily 15 min: 1-minute tests on Nonsense words until accuracy is 95%+"],
  ["Week 2", "Daily 15 min: 3-minute tests on Hardest + signs with real exam view on"],
  ["Week 3", "Daily 20 min: 5-minute tests mixing Official text and Hardest + signs"],
  ["Week 4", "Every other day: full 5-minute tests in exam mode (no backspace)"],
];

export default function Tips() {
  return (
    <section className="band">
      <div className="wrap prose">
        <h1>How to pass a hard typing test</h1>
        <p>Most data entry tests ask for 30–40 net WPM. Typing slows down a lot on unfamiliar words, signs and numbers; these lessons target exactly those.</p>
        {LESSONS.map((l) => (
          <div key={l.h}><h3>{l.h}</h3><p>{l.p}</p></div>
        ))}
        <h2 style={{ marginTop: 40 }}>A 4-week practice plan</h2>
        <div className="scroll">
          <table>
            <tbody>{PLAN.map(([w, t]) => <tr key={w}><td style={{ whiteSpace: "nowrap" }}><b>{w}</b></td><td>{t}</td></tr>)}</tbody>
          </table>
        </div>
        <p style={{ marginTop: 24 }}><Link className="btn" href="/test">Start practising</Link></p>
      </div>
    </section>
  );
}
