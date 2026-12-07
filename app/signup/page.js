import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Sign up", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <section className="band">
      <div className="wrap">
        <h1>Create your free account</h1>
        <p>Save every test, watch your progress chart and compete on the leaderboard.</p>
        <Suspense><AuthForm mode="signup" /></Suspense>
      </div>
    </section>
  );
}
