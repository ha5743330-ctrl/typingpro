import TypingTest from "@/components/TypingTest";
import { getSession } from "@/lib/auth";
import { getDateKey } from "@/lib/practice";

export const metadata = {
  title: "Daily typing challenge",
  description: "Take today's one-minute typing challenge, track your daily practice goal and build a consistent streak.",
  alternates: { canonical: "/daily-challenge" },
};

export default async function DailyChallengePage() {
  const user = await getSession();
  return <TypingTest loggedIn={!!user} challenge challengeDate={getDateKey()} />;
}
