"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function AuthForm({ mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res || !res.ok) { setErr(data.error || "Kuch ghalat ho gaya, dobara koshish karein"); return; }
    const next = params.get("next");
    router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/test");
    router.refresh();
  }

  return (
    <form className="form" onSubmit={submit}>
      {signup && <label>Name<input name="name" required minLength={2} maxLength={40} autoComplete="name" /></label>}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={signup ? 8 : 1} autoComplete={signup ? "new-password" : "current-password"} /></label>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="dark" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</button>
      <p>{signup ? <>Already have an account? <Link href="/login">Log in</Link></> : <>New here? <Link href="/signup">Create a free account</Link></>}</p>
    </form>
  );
}
