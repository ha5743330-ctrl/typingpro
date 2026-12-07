"use client";
import { useState } from "react";

export default function ContactForm() {
  const [state, setState] = useState({ busy: false, err: "", sent: false });

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, err: "", sent: false });
    const res = await fetch("/api/contact", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res && res.ok) { form.reset(); setState({ busy: false, err: "", sent: true }); }
    else setState({ busy: false, err: data.error || "Message nahi gaya, dobara koshish karein", sent: false });
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Message<textarea name="body" required minLength={5} maxLength={3000} /></label>
      {state.err && <p className="err" role="alert">{state.err}</p>}
      {state.sent && <p className="ok" role="status">Thank you, your message has been received.</p>}
      <button className="dark" disabled={state.busy}>{state.busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
