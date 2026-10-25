import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

export default async function Home() {
  let databaseStatus = "Not checked";

  try {
    await db.execute(sql`select 1`);
    databaseStatus = "Connected";
  } catch {
    databaseStatus = "Connection failed";
  }

  return (
    <main style={{ padding: 32, fontFamily: "system-ui, sans-serif" }}>
      <p style={{ marginBottom: 8, color: "#666" }}>Primyst Solutions</p>
      <h1 style={{ fontSize: 36, margin: 0 }}>Primyst Fulfilment</h1>
      <p style={{ marginTop: 12, color: "#555" }}>
        Internal business operations platform.
      </p>

      <section style={{ marginTop: 32, padding: 20, border: "1px solid #ddd", borderRadius: 12 }}>
        <strong>Database</strong>
        <p style={{ margin: "8px 0 0" }}>{databaseStatus}</p>
      </section>
    </main>
  );
}