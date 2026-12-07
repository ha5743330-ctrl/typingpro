import assert from "node:assert/strict";
import test from "node:test";
import { buildText, createSeededRandom } from "../lib/typing.js";
import {
  createPracticeStats,
  getPracticeSummary,
  normalizePracticeStats,
  recordPractice,
  updatePracticeGoal,
} from "../lib/practice.js";

const passages = [
  { level: "vocab", body: "The conscientious typist practised difficult terminology and accuracy." },
  { level: "official", body: "Record #7314; invoice total Rs. 12,450.00; reference PK-44." },
];

test("daily challenge text is stable for the same date and changes on a new date", () => {
  const first = buildText("mix", 60, passages, createSeededRandom("2026-12-07"));
  const repeat = buildText("mix", 60, passages, createSeededRandom("2026-12-07"));
  const nextDay = buildText("mix", 60, passages, createSeededRandom("2026-12-08"));

  assert.equal(first, repeat);
  assert.notEqual(first, nextDay);
});

test("all typing levels still generate passages with a seeded random source", () => {
  for (const level of ["signs", "vocab", "nonsense", "official", "records", "mix"]) {
    const text = buildText(level, 60, passages, createSeededRandom(`test-${level}`));
    assert.ok(text.length >= 60 * 14 - 1, `${level} should generate enough practice text`);
    assert.ok(!text.includes("undefined"), `${level} should not include missing values`);
  }
});

test("practice goals and challenge streaks count distinct consecutive days", () => {
  const stats = recordPractice(createPracticeStats(), { date: "2026-12-06", minutes: 5, challenge: true });
  const today = recordPractice(stats, { date: "2026-12-07", minutes: 10, challenge: true });
  const repeated = recordPractice(today, { date: "2026-12-07", minutes: 2, challenge: true });
  const summary = getPracticeSummary(repeated, "2026-12-07");

  assert.equal(summary.goalProgress, 80);
  assert.equal(summary.streak, 2);
  assert.equal(summary.challengeCompletedToday, true);
  assert.equal(getPracticeSummary(repeated, "2026-12-09").streak, 0);
});

test("invalid saved values fall back safely and only supported goals are accepted", () => {
  const normalized = normalizePracticeStats({ goalMinutes: 999, practiceMinutes: [], challengeDates: "today" });
  const updated = updatePracticeGoal(normalized, 20);
  const unchanged = updatePracticeGoal(updated, 999);

  assert.equal(normalized.goalMinutes, 15);
  assert.deepEqual(normalized.practiceMinutes, {});
  assert.deepEqual(normalized.challengeDates, []);
  assert.equal(unchanged.goalMinutes, 20);
});
