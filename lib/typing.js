// Text generators and TypingMaster-style scoring. Pure functions, used on the client.

export const LEVELS = [
  { id: "signs", label: "Hardest + signs , . ; ( ) -" },
  { id: "vocab", label: "Difficult words" },
  { id: "nonsense", label: "Nonsense words" },
  { id: "official", label: "Official text (numbers, CNIC)" },
  { id: "records", label: "Random records" },
  { id: "mix", label: "Mixed (all)" },
];
export const DURATIONS = [60, 180, 300, 600];

const r = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[r(a.length)];
const dg = (n) => Array.from({ length: n }, () => r(10)).join("");
const Lt = () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[r(23)];
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

const first = ["Ahmed", "Bilal", "Sana", "Zainab", "Imran", "Fatima", "Hamza", "Rabia", "Tariq", "Nida", "Asad", "Mehwish", "Faisal", "Kiran"];
const last = ["Khan", "Raja", "Abbasi", "Malik", "Qureshi", "Javed", "Butt", "Shah", "Awan", "Mughal"];
const city = ["Islamabad", "Rawalpindi", "Lahore", "Peshawar", "Abbottabad", "Multan", "Quetta", "Karachi"];
const sec = ["G-11/2", "F-7/4", "I-8/1", "E-11/3", "H-13", "D-12/1"];
const amt = () => `Rs. ${(r(900000) + 100).toLocaleString("en-PK")}.${dg(2)}`;
const day = () => `${String(r(28) + 1).padStart(2, "0")}-${String(r(12) + 1).padStart(2, "0")}-202${r(7)}`;

function record() {
  const f = pick(first), l = pick(last);
  return pick([
    () => `Rec#${dg(4)} | ${f} ${l} | CNIC ${dg(5)}-${dg(7)}-${dg(1)} | ${amt()} | ${day()};`,
    () => `Ref: ${Lt()}${Lt()}-${dg(3)}/${Lt().toLowerCase()}(${r(9) + 1}) issued to ${f.toLowerCase()}.${l.toLowerCase()}_${dg(2)}@mail.pk on ${day()} at ${String(r(24)).padStart(2, "0")}:${dg(2)} hrs.`,
    () => `House #${r(900) + 1}, Street ${r(60) + 1}, Sector ${pick(sec)}, ${pick(city)}-${dg(5)}; Ph: 03${dg(2)}-${dg(7)}; balance ${amt()} (${r(30) + 1}% paid).`,
    () => `Item ${Lt()}${dg(2)}-${Lt()}${Lt()}${dg(1)}: qty ${(r(5000) + 1).toLocaleString("en-PK")} @ ${amt()} = "pending"; [batch ${dg(3)}/${Lt()}] {QC: ${r(2) ? "OK" : "HOLD"}}`,
  ])();
}

const syl = ["str", "bl", "qu", "ph", "ght", "x", "zh", "ck", "rr", "sch", "thr", "pl", "gn", "ps", "wr", "kn", "mn", "tch", "dge", "y"];
const vw = ["a", "e", "i", "o", "u", "ae", "ou", "ei", "ua", "y"];
function nonsenseWord() {
  let w = "";
  for (let i = 0, n = r(3) + 2; i < n; i++) w += pick(syl) + pick(vw);
  if (r(5) === 0) w = w[0].toUpperCase() + w.slice(1);
  const k = r(9);
  return k === 0 ? `(${w})` : k === 1 ? w + "," : k === 2 ? w + ";" : k === 3 ? w + "." : k === 4 ? `${w}-${pick(vw)}${pick(syl)}` : w;
}
const nonsense = () => Array.from({ length: 22 }, nonsenseWord).join(" ") + ".";

function signsFrom(words) {
  const deco = (w) => {
    const x = pick(words);
    return [`(${w})`, `${w},`, `${w};`, `${w}.`, `${w}-${x}`, `"${w}"`, `${w}:`, `(${w}, ${x})`, `${w}/${x}`, `'${w}'`, `${w}...`, `[${w}]`, `${w}?`, `${w} -`][r(14)];
  };
  return () => {
    const a = [];
    for (let i = 0, n = 18 + r(6); i < n; i++) {
      let w = pick(words);
      if (r(2) === 0) w = w.toLowerCase();
      if (r(8) === 0) w = w[0].toUpperCase() + w.slice(1);
      a.push(r(10) < 6 ? deco(w) : w);
    }
    const t = a.join(" ");
    return t[0].toUpperCase() + t.slice(1) + pick([".", ";", ").", "!"]);
  };
}

/** passages: [{ body, level: "vocab" | "official" }] from the API */
export function buildText(level, duration, passages) {
  const vocab = shuffle(passages.filter((p) => p.level === "vocab").map((p) => p.body));
  const official = shuffle(passages.filter((p) => p.level === "official").map((p) => p.body));
  const words = [...new Set(vocab.join(" ").replace(/[^A-Za-z' -]/g, " ").split(/\s+/).filter((w) => w.length > 6))];
  let i = 0, j = 0;
  const src = {
    signs: words.length ? signsFrom(words) : nonsense,
    vocab: () => (vocab.length ? vocab[i++ % vocab.length] : nonsense()),
    nonsense,
    official: () => (official.length ? official[j++ % official.length] : record()),
    records: () => Array.from({ length: 3 }, record).join(" "),
  };
  const keys = Object.keys(src);
  const parts = [];
  let n = 0;
  while (n < duration * 14) {
    const s = (level === "mix" ? src[pick(keys)] : src[level] || src.signs)();
    parts.push(s);
    n += s.length + 1;
  }
  return parts.join(" ");
}

/** [[start, endExclusive], ...] for each word, and wordIndex per character */
export function wordRanges(text) {
  const W = [], wi = new Array(text.length);
  let st = 0;
  for (let k = 0; k <= text.length; k++) {
    const space = k === text.length || text[k] === " ";
    if (space) { if (k > st) W.push([st, k]); st = k + 1; }
    if (k < text.length) wi[k] = Math.max(0, space ? W.length - 1 : W.length);
  }
  return { W, wi };
}

/** TypingMaster-style: 5 chars = 1 word; each wrong word deducts 5 chars. */
export function score(typed, text, W, elapsedSec) {
  let wrong = 0;
  for (const [s, e] of W) {
    if (s >= typed.length) break;
    for (let k = s; k <= e && k < typed.length; k++) if (typed[k] !== text[k]) { wrong++; break; }
  }
  const min = Math.max(1, elapsedSec) / 60;
  const adj = Math.max(0, typed.length - wrong * 5);
  return {
    wrongWords: wrong,
    chars: typed.length,
    grossWpm: typed.length / 5 / min,
    netWpm: adj / 5 / min,
    accuracy: typed.length ? (adj / typed.length) * 100 : 100,
  };
}
