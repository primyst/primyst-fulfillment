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
      <div className="page-heading">
        <div>
          <p className="eyebrow">Operations overview</p>
          <h1 className="page-title">Good to see you, {staff.firstName}.</h1>
          <p className="page-description">Live operating position · {roleLabels[staff.role] ?? staff.role}</p>
        </div>
        <div className="badge badge-success">System operational</div>
      </div>
      <section style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))", gap:12 }}>
        {cards.map(([label,value]) => <article className="card card-pad" key={String(label)}>
          <div style={{ color:"var(--muted)", fontSize:12, fontWeight:600 }}>{label}</div>
          <div style={{ marginTop:8, fontFamily:"Space Grotesk", fontSize:27, fontWeight:700 }}>{value}</div>
          <span className="badge badge-neutral" style={{ marginTop:12 }}>Current</span>
        </article>)}
      </section>
      <section style={{ display:"grid", gridTemplateColumns:"minmax(0,1.6fr) minmax(280px,.8fr)", gap:16, marginTop:18 }}>
        <article className="card card-pad">
          <div style={{ display:"flex", justifyContent:"space-between", gap:16, alignItems:"center" }}>
            <div><h2 style={{ margin:0 }}>Recent activity</h2><p className="page-description">A trace of the latest operational changes.</p></div>
            <a href="/activity">View all →</a>
          </div>
          <div style={{ marginTop:16 }}>
            {summary.recentActivity.map(event => <div key={event.id} style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:12, padding:"13px 0", borderTop:"1px solid #eef2f6" }}>
              <div><div style={{ fontWeight:700 }}>{event.action.replaceAll("_"," ")}</div><div style={{ color:"var(--muted)", fontSize:12, marginTop:2 }}>{event.entityType} · {event.actorName ?? "System"}</div></div>
              <time style={{ color:"var(--muted)", fontSize:12 }}>{event.createdAt.toLocaleString("en-GB")}</time>
            </div>)}
            {summary.recentActivity.length === 0 ? <p className="page-description">No activity recorded yet.</p> : null}
          </div>
        </article>
        <article className="card card-pad">
          <h2 style={{ margin:0 }}>Order lifecycle</h2>
          <p className="page-description">Controlled movement from request to delivery.</p>
          <div style={{ marginTop:18, display:"grid", gap:10 }}>
            {["Order created","Payment confirmed","Stock reserved","Picking","Packing","Dispatch","Delivery"].map((step,index) => <div key={step} style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span className="badge badge-blue" style={{ width:27, height:27, justifyContent:"center", padding:0 }}>{index+1}</span><span>{step}</span>
            </div>)}
          </div>
        </article>
      </section>
    </AppShell>
  );
}
