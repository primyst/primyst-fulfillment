import fs from "node:fs/promises";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) throw new Error("DATABASE_URL is required for migrations");

const sql = postgres(connectionString, { max: 1, prepare: false });

try {
  await sql.begin(async (tx) => {
    await tx`CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;

    const migrationId = "001_initial_schema";
    const existing = await tx`SELECT id FROM schema_migrations WHERE id = ${migrationId}`;

    if (existing.length) {
      console.log(`Migration ${migrationId} already applied.`);
      return;
    }

    const migration = await fs.readFile(
      new URL("../db/migrations/001_initial_schema.sql", import.meta.url),
      "utf8",
    );

    await tx.unsafe(migration);
    await tx`INSERT INTO schema_migrations (id) VALUES (${migrationId})`;
    console.log(`Migration ${migrationId} applied.`);
  });
} finally {
  await sql.end();
}
