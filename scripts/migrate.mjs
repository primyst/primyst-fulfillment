import fs from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) throw new Error("DATABASE_URL is required for migrations");

const sql = postgres(connectionString, { max: 1, prepare: false });
const migrationsDir = new URL("../db/migrations/", import.meta.url);

try {
  await sql.begin(async (tx) => {
    await tx`CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;

    const files = (await fs.readdir(migrationsDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const migrationId = path.basename(file, ".sql");
      const existing = await tx`SELECT id FROM schema_migrations WHERE id = ${migrationId}`;

      if (existing.length) {
        console.log(`Migration ${migrationId} already applied.`);
        continue;
      }

      const migration = await fs.readFile(new URL(file, migrationsDir), "utf8");
      await tx.unsafe(migration);
      await tx`INSERT INTO schema_migrations (id) VALUES (${migrationId})`;
      console.log(`Migration ${migrationId} applied.`);
    }
  });
} finally {
  await sql.end();
}
