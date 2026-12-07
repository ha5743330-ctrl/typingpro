import postgres from "postgres";

// All tables live in the "typingpro" schema (see db/setup.sql), so other apps
// in the same Supabase project are never touched.
// prepare:false is required for Supabase's transaction pooler (port 6543).
// transform camel: DB columns like net_wpm come back as netWpm.
const g = globalThis;
export const sql =
  g.__sql ||
  postgres(process.env.DATABASE_URL, {
    prepare: false,
    ssl: "require",
    max: 5,
    idle_timeout: 20,
    transform: postgres.camel,
  });
if (process.env.NODE_ENV !== "production") g.__sql = sql;
