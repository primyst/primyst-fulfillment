import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { formatMoney, getDashboardSummary } from "@/lib/dashboard/service";

const roleLabels: Record<string, string> = {
  OWNER: "Owner",
  ADMINISTRATOR: "Administrator",
  OPERATIONS_MANAGER: "Operations Manager",
  WAREHOUSE_STAFF: "Warehouse Staff",
  ACCOUNTANT: "Accountant",
};

export default async function Home() {
  const staff = await getAuthenticatedStaff();
  if (!staff) redirect("/sign-in");

  const summary = await getDashboardSummary();

  const cards = [
    ["Orders today", summary.ordersToday],
    ["Awaiting payment", summary.awaitingPayment],
    ["Paid orders", summary.paidOrders],
    ["Pending fulfilment", summary.pendingFulfilment],
    ["Low stock", summary.lowStock],
    ["Confirmed revenue", formatMoney(summary.confirmedRevenue)],
  ];

  return (
    <AppShell staff={staff}>
      <section>
        <p style={{ color: "#666", marginBottom: 8 }}>Dashboard</p>
        <h1 style={{ margin: 0 }}>Good to see you, {staff.firstName}.</h1>
        <p style={{ marginTop: 10, color: "#555" }}>
          You are signed in as {roleLabels[staff.role] ?? staff.role}.
        </p>
      </section>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: 14,
        marginTop: 28,
      }}>
        {cards.map(([label, value]) => (
          <article key={String(label)} style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 18 }}>
            <div style={{ color: "#666", fontSize: 13 }}>{label}</div>
            <strong style={{ display: "block", marginTop: 8, fontSize: 25 }}>{value}</strong>
          </article>
        ))}
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(260px, 1fr)", gap: 16, marginTop: 24 }}>
        <article style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <strong>Recent activity</strong>
              <p style={{ margin: "6px 0 0", color: "#666", fontSize: 13 }}>Latest operational changes.</p>
            </div>
            <a href="/activity" style={{ fontSize: 13 }}>View all</a>
          </div>

          <div style={{ marginTop: 18 }}>
            {summary.recentActivity.map((event) => (
              <div key={event.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, padding: "12px 0", borderTop: "1px solid #f0f0f0" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{event.action.replaceAll("_", " ")}</div>
                  <div style={{ color: "#666", fontSize: 12, marginTop: 3 }}>
                    {event.entityType} · {event.actorName ?? "System"}
                  </div>
                </div>
                <time style={{ color: "#777", fontSize: 12 }}>{event.createdAt.toLocaleString("en-GB")}</time>
              </div>
            ))}
            {summary.recentActivity.length === 0 ? <p style={{ color: "#666" }}>No activity recorded yet.</p> : null}
          </div>
        </article>

        <article style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
          <strong>Operational flow</strong>
          <p style={{ color: "#666", fontSize: 13, lineHeight: 1.6 }}>
            Orders move from request to payment confirmation, inventory reservation and warehouse fulfilment.
          </p>
          <div style={{ marginTop: 18, display: "grid", gap: 9, fontSize: 13 }}>
            {["Order created", "Payment confirmed", "Stock reserved", "Pick", "Pack", "Dispatch", "Delivery"].map((step, index) => (
              <div key={step} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 24, height: 24, borderRadius: 999, background: "#f0f0f0", display: "grid", placeItems: "center", fontSize: 11 }}>{index + 1}</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
