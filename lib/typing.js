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

const r = (n, random) => Math.floor(random() * n);
const pick = (a, random) => a[r(a.length, random)];
const dg = (n, random) => Array.from({ length: n }, () => r(10, random)).join("");
const Lt = (random) => "ABCDEFGHJKLMNPQRSTUVWXYZ"[r(23, random)];
const shuffle = (a, random) => [...a].sort(() => random() - 0.5);

const first = ["Ahmed", "Bilal", "Sana", "Zainab", "Imran", "Fatima", "Hamza", "Rabia", "Tariq", "Nida", "Asad", "Mehwish", "Faisal", "Kiran"];
const last = ["Khan", "Raja", "Abbasi", "Malik", "Qureshi", "Javed", "Butt", "Shah", "Awan", "Mughal"];
const city = ["Islamabad", "Rawalpindi", "Lahore", "Peshawar", "Abbottabad", "Multan", "Quetta", "Karachi"];
const sec = ["G-11/2", "F-7/4", "I-8/1", "E-11/3", "H-13", "D-12/1"];
const amt = (random) => `Rs. ${(r(900000, random) + 100).toLocaleString("en-PK")}.${dg(2, random)}`;
const day = (random) => `${String(r(28, random) + 1).padStart(2, "0")}-${String(r(12, random) + 1).padStart(2, "0")}-202${r(7, random)}`;

function record(random) {
  const f = pick(first, random), l = pick(last, random);
  return pick([
    () => `Rec#${dg(4, random)} | ${f} ${l} | CNIC ${dg(5, random)}-${dg(7, random)}-${dg(1, random)} | ${amt(random)} | ${day(random)};`,
    () => `Ref: ${Lt(random)}${Lt(random)}-${dg(3, random)}/${Lt(random).toLowerCase()}(${r(9, random) + 1}) issued to ${f.toLowerCase()}.${l.toLowerCase()}_${dg(2, random)}@mail.pk on ${day(random)} at ${String(r(24, random)).padStart(2, "0")}:${dg(2, random)} hrs.`,
    () => `House #${r(900, random) + 1}, Street ${r(60, random) + 1}, Sector ${pick(sec, random)}, ${pick(city, random)}-${dg(5, random)}; Ph: 03${dg(2, random)}-${dg(7, random)}; balance ${amt(random)} (${r(30, random) + 1}% paid).`,
    () => `Item ${Lt(random)}${dg(2, random)}-${Lt(random)}${Lt(random)}${dg(1, random)}: qty ${(r(5000, random) + 1).toLocaleString("en-PK")} @ ${amt(random)} = "pending"; [batch ${dg(3, random)}/${Lt(random)}] {QC: ${r(2, random) ? "OK" : "HOLD"}}`,
  ], random)();
}

const syl = ["str", "bl", "qu", "ph", "ght", "x", "zh", "ck", "rr", "sch", "thr", "pl", "gn", "ps", "wr", "kn", "mn", "tch", "dge", "y"];
const vw = ["a", "e", "i", "o", "u", "ae", "ou", "ei", "ua", "y"];
function nonsenseWord(random) {
  let w = "";
  for (let i = 0, n = r(3, random) + 2; i < n; i++) w += pick(syl, random) + pick(vw, random);
  if (r(5, random) === 0) w = w[0].toUpperCase() + w.slice(1);
  const k = r(9, random);
  return k === 0 ? `(${w})` : k === 1 ? w + "," : k === 2 ? w + ";" : k === 3 ? w + "." : k === 4 ? `${w}-${pick(vw, random)}${pick(syl, random)}` : w;
}
const nonsense = (random) => Array.from({ length: 22 }, () => nonsenseWord(random)).join(" ") + ".";

function signsFrom(words, random) {
  const deco = (w) => {
    const x = pick(words, random);
    return [`(${w})`, `${w},`, `${w};`, `${w}.`, `${w}-${x}`, `"${w}"`, `${w}:`, `(${w}, ${x})`, `${w}/${x}`, `'${w}'`, `${w}...`, `[${w}]`, `${w}?`, `${w} -`][r(14, random)];
  };
  return () => {
    const a = [];
    for (let i = 0, n = 18 + r(6, random); i < n; i++) {
      let w = pick(words, random);
      if (r(2, random) === 0) w = w.toLowerCase();
      if (r(8, random) === 0) w = w[0].toUpperCase() + w.slice(1);
      a.push(r(10, random) < 6 ? deco(w) : w);
    }
    const t = a.join(" ");
    return t[0].toUpperCase() + t.slice(1) + pick([".", ";", ").", "!"], random);
  };
}

export function createSeededRandom(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** passages: [{ body, level: "vocab" | "official" }] from the API */
export function buildText(level, duration, passages, random = Math.random) {
  const vocab = shuffle(passages.filter((p) => p.level === "vocab").map((p) => p.body), random);
  const official = shuffle(passages.filter((p) => p.level === "official").map((p) => p.body), random);
  const words = [...new Set(vocab.join(" ").replace(/[^A-Za-z' -]/g, " ").split(/\s+/).filter((w) => w.length > 6))];
  let i = 0, j = 0;
  const src = {
    signs: words.length ? signsFrom(words, random) : () => nonsense(random),
    vocab: () => (vocab.length ? vocab[i++ % vocab.length] : nonsense(random)),
    nonsense: () => nonsense(random),
    official: () => (official.length ? official[j++ % official.length] : record(random)),
    records: () => Array.from({ length: 3 }, () => record(random)).join(" "),
  };
  const keys = Object.keys(src);
  const parts = [];
  let n = 0;
  while (n < duration * 14) {
    const s = (level === "mix" ? src[pick(keys, random)] : src[level] || src.signs)();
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
