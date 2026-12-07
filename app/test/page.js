import TypingTest from "@/components/TypingTest";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Typing test" };

export default async function TestPage() {
  const user = await getSession();
  return <TypingTest loggedIn={!!user} />;
}
