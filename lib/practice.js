export const PRACTICE_STORAGE_KEY = "tp-practice-stats";
export const PRACTICE_STATS_EVENT = "tp-practice-stats-change";
export const PRACTICE_GOALS = [10, 15, 20, 30];

export function getDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function createPracticeStats() {
  return { goalMinutes: 15, practiceMinutes: {}, challengeDates: [] };
}

export function normalizePracticeStats(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return createPracticeStats();
  const goalMinutes = PRACTICE_GOALS.includes(value.goalMinutes) ? value.goalMinutes : 15;
  const practiceMinutes = {};
  if (value.practiceMinutes && typeof value.practiceMinutes === "object" && !Array.isArray(value.practiceMinutes)) {
    for (const [date, minutes] of Object.entries(value.practiceMinutes)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(minutes) && minutes > 0) {
        practiceMinutes[date] = minutes;
      }
    }
  }
  const challengeDates = Array.isArray(value.challengeDates)
    ? [...new Set(value.challengeDates.filter((date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)))]
    : [];
  return { goalMinutes, practiceMinutes, challengeDates };
}

export function updatePracticeGoal(stats, goalMinutes) {
  const normalized = normalizePracticeStats(stats);
  if (PRACTICE_GOALS.includes(goalMinutes)) normalized.goalMinutes = goalMinutes;
  return normalized;
}

export function recordPractice(stats, { minutes, date, challenge = false }) {
  const normalized = normalizePracticeStats(stats);
  const key = date || getDateKey();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Number.isFinite(minutes) || minutes <= 0) return normalized;

  normalized.practiceMinutes[key] = (normalized.practiceMinutes[key] || 0) + minutes;
  if (challenge) normalized.challengeDates = [...new Set([...normalized.challengeDates, key])].slice(-365);
  return normalized;
}

export function getPracticeSummary(stats, today = getDateKey()) {
  const normalized = normalizePracticeStats(stats);
  const minutes = normalized.practiceMinutes[today] || 0;
  const completed = new Set(normalized.challengeDates);
  let day = today;
  if (!completed.has(day)) {
    const yesterday = new Date(`${day}T00:00:00.000Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    day = getDateKey(yesterday);
  }

  let streak = 0;
  while (completed.has(day)) {
    streak++;
    const previous = new Date(`${day}T00:00:00.000Z`);
    previous.setUTCDate(previous.getUTCDate() - 1);
    day = getDateKey(previous);
  }

  return {
    goalMinutes: normalized.goalMinutes,
    minutes,
    goalProgress: Math.min(100, Math.round((minutes / normalized.goalMinutes) * 100)),
    streak,
    challengeCompletedToday: completed.has(today),
  };
}
