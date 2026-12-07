import TypingTest from "@/components/TypingTest";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "Free typing test",
  description: "Take a free one-, three-, five- or ten-minute typing test with difficult words, punctuation and realistic data-entry text.",
  alternates: { canonical: "/test" },
};

export default async function TestPage() {
  const user = await getSession();
  return <TypingTest loggedIn={!!user} />;
}
