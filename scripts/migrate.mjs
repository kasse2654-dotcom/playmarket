// Applique db/schema.sql sur la base Neon (lancé automatiquement avant chaque build).
import { readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

// Un aperçu Vercel (branche pas encore validée) ne doit jamais modifier la vraie base.
if (process.env.VERCEL_ENV === "preview") {
  console.log("[migrate] aperçu Vercel : migration ignorée.");
  process.exit(0);
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL absent : migration ignorée.");
  process.exit(0);
}
const pool = new Pool({ connectionString: url });
try {
  await pool.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  if (process.env.ADMIN_EMAIL) {
    const r = await pool.query("update users set role = 'admin' where lower(email) = lower($1) and role <> 'admin'", [process.env.ADMIN_EMAIL]);
    if (r.rowCount) console.log("[migrate] compte admin activé.");
  }
  console.log("[migrate] base à jour.");
} finally {
  await pool.end();
}
