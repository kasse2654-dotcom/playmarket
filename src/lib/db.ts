import "server-only";
import { neon } from "@neondatabase/serverless";

let _sql: ReturnType<typeof neon> | null = null;

// Client SQL Neon (HTTP). Utilisation : await sql`select ...`
export function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant");
  _sql ??= neon(process.env.DATABASE_URL);
  return _sql(strings, ...values) as Promise<Record<string, unknown>[]>;
}

// Message lisible d'une erreur levée par une fonction SQL (raise exception)
export function dbError(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  return m.length < 160 ? m : "Une erreur est survenue. Réessaie.";
}
