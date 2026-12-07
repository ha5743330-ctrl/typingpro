"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LEVELS, DURATIONS, buildText, createSeededRandom, wordRanges, score } from "@/lib/typing";
import { PRACTICE_STORAGE_KEY, PRACTICE_STATS_EVENT, getDateKey, normalizePracticeStats, recordPractice } from "@/lib/practice";

const fmt = (x) => { const c = Math.ceil(x); return `${Math.floor(c / 60)}:${String(c % 60).padStart(2, "0")}`; };
const ARROWS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"];

function loadSettings() {
  try { return JSON.parse(localStorage.getItem("tp-settings") || "{}"); } catch { return {}; }
}

export default function TypingTest({ loggedIn, challenge = false, challengeDate }) {
  const [passages, setPassages] = useState(null);
  const [passageError, setPassageError] = useState(false);
  const [practiceStorageError, setPracticeStorageError] = useState(false);
  const [cfg, setCfg] = useState(challenge
    ? { duration: 60, level: "mix", target: 40, examView: true, strict: false }
    : { duration: 300, level: "signs", target: 40, examView: true, strict: false });
  const [live, setLive] = useState({ left: challenge ? 60 : 300, net: 0, acc: 100, wrong: 0 });
  const [result, setResult] = useState(null);
  const [saveMsg, setSaveMsg] = useState("");
  const [nonce, setNonce] = useState(0);

  const pasRef = useRef(null), inpRef = useRef(null), resRef = useRef(null);
  const st = useRef({ text: "", W: [], wi: [], spans: [], prev: 0, lastV: "", start: 0, running: false, done: false, keys: 0, miss: {}, timer: null });

  useEffect(() => {
    if (!challenge) {
      const s = loadSettings();
      setCfg((c) => ({ ...c, ...s }));
    }
    fetch("/api/passages")
      .then((r) => {
        if (!r.ok) throw new Error(`Passage request failed with status ${r.status}`);
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data.passages)) throw new Error("Passage response did not contain a passage list.");
        setPassages(data.passages);
      })
      .catch((error) => {
        console.error("Could not load typing passages.", error);
        setPassageError(true);
        setPassages([]);
      });
  }, [challenge]);
  useEffect(() => {
    if (!challenge) {
      try { localStorage.setItem("tp-settings", JSON.stringify(cfg)); } catch (error) {
        console.error("Could not save typing test settings.", error);
      }
    }
  }, [cfg, challenge]);

  const elapsed = () => Math.min(cfg.duration, (performance.now() - st.current.start) / 1000);

  const updateLive = useCallback(() => {
    const s = st.current, el = s.running ? elapsed() : s.done ? s.finalElapsed : 0;
    const sc = score(inpRef.current?.value || "", s.text, s.W, el);
    setLive({ left: s.done ? 0 : cfg.duration - el, net: s.running || s.done ? Math.round(sc.netWpm) : 0, acc: Math.round(sc.accuracy), wrong: sc.wrongWords });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.duration]);

  // Build a new test whenever settings change or "New test" is pressed
  useEffect(() => {
    if (!passages) return;
    const s = st.current;
    clearInterval(s.timer);
    const text = buildText(cfg.level, cfg.duration, passages, challenge ? createSeededRandom(challengeDate) : Math.random);
    const { W, wi } = wordRanges(text);
    Object.assign(s, { text, W, wi, prev: 0, lastV: "", running: false, done: false, keys: 0, miss: {}, start: 0, finalElapsed: 0 });
    const pas = pasRef.current;
    pas.textContent = "";
    const fr = document.createDocumentFragment();
    s.spans = [...text].map((ch) => { const sp = document.createElement("span"); sp.textContent = ch; fr.appendChild(sp); return sp; });
    pas.appendChild(fr);
    pas.scrollTop = 0;
    if (!cfg.examView) s.spans[0].className = "c";
    const inp = inpRef.current;
    inp.value = ""; inp.disabled = false; inp.focus();
    setResult(null); setSaveMsg("");
    setLive({ left: cfg.duration, net: 0, acc: 100, wrong: 0 });
    return () => clearInterval(s.timer);
  }, [passages, cfg.level, cfg.duration, cfg.examView, cfg.strict, nonce, challenge, challengeDate]);

  function scrollToCursor(i) {
    const pas = pasRef.current, c = st.current.spans[Math.min(i, st.current.spans.length - 1)];
    if (!c) return;
    const top = c.offsetTop - pas.offsetTop;
    if (top > pas.scrollTop + pas.clientHeight * 0.55 || top < pas.scrollTop) pas.scrollTop = top - pas.clientHeight * 0.3;
  }

  function paint() {
    const s = st.current, v = inpRef.current.value, a = Math.min(s.prev, v.length), b = Math.max(s.prev, v.length);
    if (cfg.examView) {
      const L = s.text.length - 1;
      const w0 = Math.max(0, s.wi[Math.max(0, Math.min(L, a - 2))] - 1), w1 = Math.min(s.W.length - 1, s.wi[Math.min(L, b + 1)] + 1);
      for (let w = w0; w <= w1; w++) {
        const [s0, e] = s.W[w];
        let bad = false;
        if (v.length > e || (v.length >= e && e >= s.text.length))
          for (let k = s0; k <= e && k < v.length; k++) if (v[k] !== s.text[k]) { bad = true; break; }
        for (let k = s0; k < e; k++) s.spans[k].className = bad ? "x" : "";
      }
    } else {
      for (let i = Math.max(0, a - 1); i <= b && i < s.spans.length; i++)
        s.spans[i].className = i < v.length ? (v[i] === s.text[i] ? "o" : "x") : i === v.length ? "c" : "";
    }
    s.prev = v.length;
    scrollToCursor(v.length);
  }

  function onKeyDown(e) {
    if (st.current.done) return;
    if (cfg.strict && (e.key === "Backspace" || e.key === "Delete" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"))) { e.preventDefault(); return; }
    if (ARROWS.includes(e.key) || e.key === "Enter") e.preventDefault();
  }
  const toEnd = () => { const n = inpRef.current.value.length; inpRef.current.setSelectionRange(n, n); };

  function onInput() {
    const s = st.current, inp = inpRef.current;
    if (s.done) return;
    let v = inp.value.replace(/\n/g, "");
    if (cfg.strict && v.length < s.prev) { inp.value = s.lastV; toEnd(); return; }
    if (v.length > s.text.length) v = v.slice(0, s.text.length);
    inp.value = v;
    if (!s.running && v.length) {
      s.running = true; s.start = performance.now();
      s.timer = setInterval(() => { if (elapsed() >= cfg.duration) finish(); else updateLive(); }, 200);
    }
    for (let i = s.prev; i < v.length; i++) {
      s.keys++;
      if (v[i] !== s.text[i]) { const k = s.text[i] === " " ? "space" : s.text[i]; s.miss[k] = (s.miss[k] || 0) + 1; }
    }
    s.lastV = v;
    paint(); updateLive();
    if (v.length >= s.text.length) finish();
  }

  async function finish() {
    const s = st.current;
    if (s.done) return;
    clearInterval(s.timer);
    s.finalElapsed = Math.max(1, elapsed());
    s.running = false; s.done = true;
    inpRef.current.disabled = true;
    const sc = score(inpRef.current.value, s.text, s.W, s.finalElapsed);
    const top = Object.entries(s.miss).sort((a, b) => b[1] - a[1]).slice(0, 10);
    setResult({ ...sc, keys: s.keys, top, elapsed: s.finalElapsed });
    try {
      const current = normalizePracticeStats(JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "null"));
      const updated = recordPractice(current, {
        minutes: s.finalElapsed / 60,
        date: challengeDate || getDateKey(),
        challenge,
      });
      localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(PRACTICE_STATS_EVENT));
      setPracticeStorageError(false);
    } catch (error) {
      console.error("Could not save practice activity to local storage.", error);
      setPracticeStorageError(true);
    }
    updateLive();
    setTimeout(() => resRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    if (!loggedIn) { setSaveMsg("login"); return; }
    if (s.finalElapsed < 5) return;
    try {
      const res = await fetch("/api/results", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...sc, duration: cfg.duration, elapsed: s.finalElapsed, level: cfg.level, strict: cfg.strict }),
      });
      setSaveMsg(res.ok ? "saved" : "error");
    } catch { setSaveMsg("error"); }
  }

  const set = (k) => (e) => setCfg((c) => ({ ...c, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.type === "select-one" && k !== "level" ? +e.target.value : e.target.value }));
  const net = result ? Math.round(result.netWpm) : 0, pass = result && net >= cfg.target;

  return (
    <>
      <section className="band top">
        <div className="wrap">
          <h1>{challenge ? "Daily typing challenge" : "Typing test"}</h1>
          <p className="lead">{challenge
            ? "A fresh one-minute mixed-level challenge every day. Finish it to build your daily streak."
            : "Timer starts on your first key. Pasting is blocked. Scoring works like TypingMaster."}</p>
          <div className="ctl">
            {challenge ? (
              <span className="pill">1 minute · mixed difficulty · 40 WPM target</span>
            ) : (
              <>
                <label>Time
                  <select value={cfg.duration} onChange={set("duration")}>
                    {DURATIONS.map((d) => <option key={d} value={d}>{d / 60} min</option>)}
                  </select>
                </label>
                <label>Difficulty
                  <select value={cfg.level} onChange={set("level")}>
                    {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                  </select>
                </label>
                <label>Pass target (WPM)
                  <input type="number" min="10" max="120" value={cfg.target} onChange={(e) => setCfg((c) => ({ ...c, target: +e.target.value || 40 }))} style={{ width: 110 }} />
                </label>
                <label className="chk"><input type="checkbox" checked={cfg.examView} onChange={set("examView")} /> Real exam view: only wrong words turn red</label>
                <label className="chk"><input type="checkbox" checked={cfg.strict} onChange={set("strict")} /> Exam mode: no backspace</label>
              </>
            )}
            <button className="dark" onClick={() => setNonce((n) => n + 1)}>New test</button>
          </div>
          <div className="meters">
            <div className="m hot"><b>{fmt(Math.max(0, live.left))}</b><span>Time left</span></div>
            <div className="m"><b>{live.net}</b><span>Net WPM</span></div>
            <div className="m"><b>{live.acc}%</b><span>Accuracy</span></div>
            <div className="m"><b>{live.wrong}</b><span>Wrong words</span></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="lab"><span>Passage: copy exactly, including capitals, commas and spaces</span>{passages === null && <span>Loading passages…</span>}</div>
          {passageError && <p className="err" role="status">Saved passages could not be loaded. A generated practice passage is available instead.</p>}
          <div ref={pasRef} className={`pas${cfg.examView ? " ev" : ""}`} role="region" aria-label="Passage to type" />
          <div className="lab"><span>Type here</span><span>{cfg.strict ? "Exam mode: backspace is off" : "Click the box and start typing"}</span></div>
          <textarea ref={inpRef} className="inp" spellCheck={false} autoComplete="off" autoCapitalize="off" autoCorrect="off" aria-label="Typing box" disabled={passages === null}
            onKeyDown={onKeyDown} onInput={onInput} onClick={toEnd} onSelect={toEnd}
            onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()} onCut={(e) => e.preventDefault()} />
          <p className="note">5 characters = 1 word. Each wrong word deducts 5 characters. Net WPM = (characters − 5 × wrong words) ÷ 5 ÷ minutes. A word fixed with backspace before moving on is not counted as wrong.</p>
        </div>
      </section>

      {result && (
        <section className="band" ref={resRef}>
          <div className="wrap card">
            <div className="verdict">
              <div><span>Your net speed</span><div className="big">{net}</div></div>
              <div>
                <h2>{pass ? "Passed" : "Not yet"}</h2>
                <p>{pass ? `You cleared the ${cfg.target} WPM target. Try a harder level or exam mode next.` : `${cfg.target - net} WPM short of the ${cfg.target} WPM target. Cut wrong words first; speed follows accuracy.`}</p>
              </div>
            </div>
            <div className="bar"><i style={{ width: `${Math.min(100, (net / (cfg.target * 1.5)) * 100)}%` }} /></div>
            <div className="grid">
              {[[Math.round(result.grossWpm), "Gross WPM"], [Math.round(result.accuracy) + "%", "Accuracy"], [result.wrongWords, "Wrong words"], [result.keys, "Keys pressed"], [result.chars, "Characters"], [(result.elapsed / 60).toFixed(1) + " min", "Time used"]].map(([b, l]) => (
                <div key={l}><b>{b}</b><span>{l}</span></div>
              ))}
            </div>
            <h3>Keys you missed most</h3>
            <div className="keys">{result.top.length ? result.top.map(([k, n]) => <span key={k}>{k} × {n}</span>) : <span>No mistakes. Excellent.</span>}</div>
            {challenge && !practiceStorageError && <p className="ok" role="status">Daily challenge complete. Your streak has been updated on this device.</p>}
            <p className="save">
              {saveMsg === "saved" && <>Result saved. <Link href="/history">See your progress</Link></>}
              {saveMsg === "error" && "Result could not be saved."}
              {saveMsg === "login" && <><Link href={challenge ? "/login?next=/daily-challenge" : "/login?next=/test"}>Log in</Link> or <Link href="/signup">sign up</Link> to save results and join the leaderboard.</>}
            </p>
            {practiceStorageError && <p className="err" role="status">Practice time could not be saved in this browser.</p>}
            <button className="dark" onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); setNonce((n) => n + 1); }}>Try again with a new passage</button>
          </div>
        </section>
      )}
    </>
  );
}
