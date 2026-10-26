import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { formatMoney, getDashboardSummary } from "@/lib/dashboard/service";

const roleLabels: Record<string, string> = {
  OWNER: "Owner", ADMINISTRATOR: "Administrator", OPERATIONS_MANAGER: "Operations Manager",
  WAREHOUSE_STAFF: "Warehouse Staff", ACCOUNTANT: "Accountant",
};

const statusClass: Record<string, string> = {
  DRAFT: "badge-neutral", AWAITING_PAYMENT: "badge-warning", PAID: "badge-success",
  CANCELLED: "badge-danger", REFUNDED: "badge-neutral",
  PENDING: "badge-warning", PICKING: "badge-blue", PACKING: "badge-blue",
  DISPATCHED: "badge-success", DELIVERED: "badge-success",
};

export default async function Home() {
  const staff = await getAuthenticatedStaff();
  if (!staff) redirect("/sign-in");
  const summary = await getDashboardSummary();

  const cards = [
    ["Orders today", summary.ordersToday, "New orders"],
    ["Awaiting payment", summary.awaitingPayment, "Need confirmation"],
    ["Paid orders", summary.paidOrders, "Ready / processing"],
    ["Pending fulfilment", summary.pendingFulfilment, "Warehouse queue"],
    ["Low stock", summary.lowStock, "At or below threshold"],
    ["Confirmed revenue", formatMoney(summary.confirmedRevenue), "All confirmed payments"],
  ];

  return (
    <AppShell staff={staff}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Operations overview</p>
          <h1 className="page-title">Good to see you, {staff.firstName}.</h1>
          <p className="page-description">Live operating position · {roleLabels[staff.role] ?? staff.role}</p>
        </div>
        <div className="badge badge-success"><span className="status-dot" />System operational</div>
      </div>

      <section className="metric-grid">
        {cards.map(([label, value, hint]) => (
          <article className="card metric-card" key={String(label)}>
            <div className="metric-label">{label}</div>
            <div className="metric-value">{value}</div>
            <div className="metric-hint">{hint}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid dashboard-grid-primary">
        <article className="card card-pad">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Demand</p>
              <h2>Orders created</h2>
              <p className="page-description">Actual orders created over the last seven days.</p>
            </div>
            <span className="badge badge-neutral">7 days</span>
          </div>
          <ActivityChart data={summary.orderActivity} />
        </article>

        <article className="card card-pad">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Order control</p>
              <h2>Current pipeline</h2>
              <p className="page-description">Live order distribution by status.</p>
            </div>
          </div>
          <div className="pipeline-list">
            {summary.orderPipeline.map((item) => (
              <div className="pipeline-row" key={item.status}>
                <div className="pipeline-main">
                  <span className={`badge ${statusClass[item.status] ?? "badge-neutral"}`}>{item.label}</span>
                  <span className="pipeline-count">{item.count}</span>
                </div>
                <div className="pipeline-track">
                  <div className="pipeline-fill" style={{ width: `${Math.min(100, item.count > 0 ? Math.max(8, (item.count / Math.max(...summary.orderPipeline.map((x) => x.count), 1)) * 100) : 0)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-secondary">
        <article className="card card-pad">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Warehouse</p>
              <h2>Fulfilment queue</h2>
              <p className="page-description">Where paid orders currently sit in the warehouse workflow.</p>
            </div>
            <a className="section-link" href="/fulfilment">Open fulfilment →</a>
          </div>
          <div className="fulfilment-grid">
            {summary.fulfilmentPipeline.map((item) => (
              <div className="fulfilment-stat" key={item.status}>
                <span className={`badge ${statusClass[item.status] ?? "badge-neutral"}`}>{item.label}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="card card-pad">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Traceability</p>
              <h2>Recent activity</h2>
            </div>
            <a className="section-link" href="/activity">View all →</a>
          </div>
          <div className="activity-list">
            {summary.recentActivity.map((event) => (
              <div className="activity-row" key={event.id}>
                <span className="activity-dot" />
                <div className="activity-copy">
                  <strong>{event.action.replaceAll("_", " ")}</strong>
                  <span>{event.entityType} · {event.actorName ?? "System"}</span>
                </div>
                <time>{event.createdAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</time>
              </div>
            ))}
            {summary.recentActivity.length === 0 ? <div className="empty-state">No activity recorded yet.</div> : null}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
