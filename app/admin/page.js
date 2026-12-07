import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function Admin() {
  const me = await requireAdmin();
  const [passages, messages, users, [totals]] = await Promise.all([
    sql`select * from typingpro.passages order by created_at desc`,
    sql`select * from typingpro.messages order by created_at desc limit 200`,
    sql`
      select u.id, u.name, u.email, u.role, u.created_at,
             count(r.id)::int as tests, coalesce(round(max(r.net_wpm)), 0)::int as best
      from typingpro.users u left join typingpro.results r on r.user_id = u.id
      group by u.id order by u.created_at desc limit 500`,
    sql`
      select (select count(*) from typingpro.users)::int as users,
             (select count(*) from typingpro.results)::int as tests,
             (select count(*) from typingpro.results where created_at >= now() - interval '7 days')::int as week`,
  ]);
  const json = (x) => JSON.parse(JSON.stringify(x)); // Dates -> strings for the client component

  return (
    <section className="band">
      <div className="wrap">
        <h1>Admin panel</h1>
        <div className="meters" style={{ margin: "18px 0 8px" }}>
          <div className="m"><b>{totals.users}</b><span>Users</span></div>
          <div className="m"><b>{totals.tests}</b><span>Tests taken</span></div>
          <div className="m"><b>{totals.week}</b><span>Tests this week</span></div>
          <div className="m hot"><b>{messages.filter((m) => !m.read).length}</b><span>Unread messages</span></div>
        </div>
        <AdminPanel
          meId={me.id}
          passages={json(passages)}
          messages={json(messages)}
          users={json(users)}
        />
      </div>
    </section>
  );
}
