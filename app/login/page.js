import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Log in", robots: { index: false, follow: false } };

export default function Login() {
  return (
    <section className="band">
      <div className="wrap">
        <h1>Log in</h1>
        <p>Log in to save your results and appear on the leaderboard.</p>
        <Suspense><AuthForm mode="login" /></Suspense>
      </div>
    </section>
  );
}
