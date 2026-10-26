import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { listAuditEvents } from "@/lib/dashboard/service";

export default async function ActivityPage() {
  const staff = await getAuthenticatedStaff();
  if (!staff) redirect("/sign-in");

  const events = await listAuditEvents();

  return (
    <AppShell staff={staff}>
      <section>
        <p style={{ color: "#666", marginBottom: 8 }}>Activity</p>
        <h1 style={{ margin: 0 }}>Audit history</h1>
        <p style={{ marginTop: 10, color: "#555" }}>
          A record of important actions performed in the system.
        </p>
      </section>

      <section style={{ marginTop: 24, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #e5e5e5", textAlign: "left" }}>
              <th style={{ padding: 14 }}>Time</th>
              <th style={{ padding: 14 }}>Actor</th>
              <th style={{ padding: 14 }}>Action</th>
              <th style={{ padding: 14 }}>Entity</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                <td style={{ padding: 14, whiteSpace: "nowrap" }}>{event.createdAt.toLocaleString("en-GB")}</td>
                <td style={{ padding: 14 }}>{event.actorName}</td>
                <td style={{ padding: 14, fontWeight: 600 }}>{event.action.replaceAll("_", " ")}</td>
                <td style={{ padding: 14 }}>{event.entityType} · {event.entityId.slice(0, 8)}</td>
              </tr>
            ))}
            {events.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: 24, color: "#666" }}>No activity recorded yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
