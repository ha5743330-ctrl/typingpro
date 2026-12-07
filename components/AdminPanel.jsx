"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const EMPTY = { id: null, title: "", level: "vocab", body: "", active: true };
const fmt = (d) => new Intl.DateTimeFormat("en-PK", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Karachi" }).format(new Date(d));

export default function AdminPanel({ meId, passages, messages, users }) {
  const router = useRouter();
  const [tab, setTab] = useState("passages");
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ text: "", bad: false });
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState(null); // in-page confirm instead of window.confirm

  async function call(url, method, body) {
    setBusy(true); setMsg({ text: "", bad: false });
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setBusy(false); setConfirmId(null);
    if (!res || !res.ok) { setMsg({ text: data.error || "Request failed", bad: true }); return false; }
    router.refresh();
    return true;
  }

  async function savePassage(e) {
    e.preventDefault();
    const ok = form.id
      ? await call(`/api/admin/passages/${form.id}`, "PUT", form)
      : await call("/api/admin/passages", "POST", form);
    if (ok) { setMsg({ text: form.id ? "Passage updated" : "Passage added", bad: false }); setForm(EMPTY); }
  }

  const Confirm = ({ id, label, onYes }) =>
    confirmId === id ? (
      <span className="row"><span>Sure?</span><button className="danger" disabled={busy} onClick={onYes}>Yes, {label}</button><button onClick={() => setConfirmId(null)}>Cancel</button></span>
    ) : (
      <button className="danger" onClick={() => setConfirmId(id)}>{label}</button>
    );

  const unread = messages.filter((m) => !m.read).length;

  return (
    <>
      <div className="tabs" role="tablist">
        {[["passages", `Passages (${passages.length})`], ["messages", `Messages${unread ? ` (${unread} new)` : ""}`], ["users", `Users (${users.length})`]].map(([k, l]) => (
          <a key={k} href={`#${k}`} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={(e) => { e.preventDefault(); setTab(k); setConfirmId(null); }}>{l}</a>
        ))}
      </div>
      {msg.text && <p className={msg.bad ? "err" : "ok"} role="status">{msg.text}</p>}

      {tab === "passages" && (
        <>
          <form className="form card" style={{ maxWidth: "none" }} onSubmit={savePassage}>
            <h3 style={{ margin: 0 }}>{form.id ? "Edit passage" : "Add a new passage"}</h3>
            <div className="row">
              <label style={{ flex: "2 1 240px" }}>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required minLength={2} maxLength={80} /></label>
              <label style={{ flex: "1 1 200px" }}>Level
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                  <option value="vocab">Difficult words (also feeds Hardest + signs)</option>
                  <option value="official">Official text (numbers, CNIC)</option>
                </select>
              </label>
            </div>
            <label>Passage text (40+ characters)<textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required minLength={40} maxLength={5000} /></label>
            <label className="row" style={{ fontWeight: 500 }}><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} style={{ width: 20, height: 20 }} /> Active (used in tests)</label>
            <div className="row">
              <button className="dark" disabled={busy}>{form.id ? "Save changes" : "Add passage"}</button>
              {form.id && <button type="button" onClick={() => setForm(EMPTY)}>Cancel edit</button>}
            </div>
          </form>
          <div className="scroll" style={{ marginTop: 20 }}>
            <table>
              <thead><tr><th>Title</th><th>Level</th><th>Text</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {passages.map((p) => (
                  <tr key={p.id}>
                    <td><b>{p.title}</b></td>
                    <td>{p.level === "vocab" ? "Difficult words" : "Official"}</td>
                    <td style={{ maxWidth: 420 }}>{p.body.length > 140 ? p.body.slice(0, 140) + "…" : p.body}</td>
                    <td>{p.active ? "Active" : <span className="pill">Hidden</span>}</td>
                    <td>
                      <div className="row">
                        <button onClick={() => { setForm({ id: p.id, title: p.title, level: p.level, body: p.body, active: p.active }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                        <button disabled={busy} onClick={() => call(`/api/admin/passages/${p.id}`, "PUT", { active: !p.active })}>{p.active ? "Hide" : "Show"}</button>
                        <Confirm id={`p-${p.id}`} label="Delete" onYes={() => call(`/api/admin/passages/${p.id}`, "DELETE")} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "messages" && (
        messages.length === 0 ? <p className="card">No messages yet.</p> : (
          <div style={{ display: "grid", gap: 12 }}>
            {messages.map((m) => (
              <div key={m.id} className="card" style={m.read ? undefined : { borderColor: "var(--org)" }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b>{m.name} · {m.email}</b><span className="note">{fmt(m.createdAt)}{!m.read && " · new"}</span>
                </div>
                <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
                <div className="row">
                  {!m.read && <button disabled={busy} onClick={() => call(`/api/admin/messages/${m.id}`, "PUT")}>Mark as read</button>}
                  <Confirm id={`m-${m.id}`} label="Delete" onYes={() => call(`/api/admin/messages/${m.id}`, "DELETE")} />
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === "users" && (
        <div className="scroll">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th className="n">Tests</th><th className="n">Best WPM</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td><td>{u.email}</td><td style={{ whiteSpace: "nowrap" }}>{fmt(u.createdAt)}</td>
                  <td className="n">{u.tests}</td><td className="n">{u.best}</td>
                  <td>{u.role === "admin" ? <b>Admin</b> : "User"}</td>
                  <td>
                    {u.id === meId ? <span className="note">You</span> : (
                      <div className="row">
                        <button disabled={busy} onClick={() => call(`/api/admin/users/${u.id}`, "PUT", { role: u.role === "admin" ? "user" : "admin" })}>{u.role === "admin" ? "Remove admin" : "Make admin"}</button>
                        <Confirm id={`r-${u.id}`} label="Clear results" onYes={() => call(`/api/admin/users/${u.id}?what=results`, "DELETE")} />
                        <Confirm id={`u-${u.id}`} label="Delete user" onYes={() => call(`/api/admin/users/${u.id}`, "DELETE")} />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
