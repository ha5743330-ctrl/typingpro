"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  createPracticeStats,
  getDateKey,
  getPracticeSummary,
  normalizePracticeStats,
  PRACTICE_GOALS,
  PRACTICE_STATS_EVENT,
  PRACTICE_STORAGE_KEY,
  updatePracticeGoal,
} from "@/lib/practice";

function readStats() {
  try {
    return normalizePracticeStats(JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || "null"));
  } catch {
    return createPracticeStats();
  }
}

export default function PracticeDashboard() {
  const [summary, setSummary] = useState(null);

  const refresh = useCallback(() => {
    setSummary(getPracticeSummary(readStats()));
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(PRACTICE_STATS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener(PRACTICE_STATS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  function changeGoal(event) {
    const next = updatePracticeGoal(readStats(), Number(event.target.value));
    try {
      localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PRACTICE_STATS_EVENT));
    } catch (error) {
      console.error("Could not save practice goal to local storage.", error);
    }
  }

  const current = summary || getPracticeSummary(createPracticeStats(), getDateKey());
  return (
    <section className="band">
      <div className="wrap">
        <div className="practice-dashboard card">
          <div className="practice-heading">
            <div>
              <span className="eyebrow">Build a daily habit</span>
              <h2>Your practice</h2>
            </div>
            <Link className="btn" href="/daily-challenge">
              {current.challengeCompletedToday ? "Replay today’s challenge" : "Take today’s challenge"}
            </Link>
          </div>
          <div className="practice-progress">
            <div className="practice-progress-label">
              <span>Today&apos;s goal</span>
              <label>
                <span className="sr-only">Daily practice goal</span>
                <select value={current.goalMinutes} onChange={changeGoal} aria-label="Daily practice goal">
                  {PRACTICE_GOALS.map((goal) => <option key={goal} value={goal}>{goal} min</option>)}
                </select>
              </label>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Daily practice goal progress"
              aria-valuemin={0}
              aria-valuemax={current.goalMinutes}
              aria-valuenow={Math.min(current.minutes, current.goalMinutes)}
            >
              <span style={{ width: `${current.goalProgress}%` }} />
            </div>
            <p className="note">{Math.floor(current.minutes)} of {current.goalMinutes} minutes practiced today</p>
          </div>
          <div className="practice-streak" aria-live="polite">
            <b>{current.streak}</b>
            <span>day{current.streak === 1 ? "" : "s"} in your daily challenge streak</span>
          </div>
          <p className="note">Practice time and streaks are saved in this browser on this device.</p>
        </div>
      </div>
    </section>
  );
}
