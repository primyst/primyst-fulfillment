import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";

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
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 16,
        marginTop: 28,
      }}>
        {["Customers", "Orders", "Fulfilment"].map((module) => (
          <article key={module} style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
            <strong>{module}</strong>
            <p style={{ color: "#666" }}>This module will be added in the next vertical slice.</p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
