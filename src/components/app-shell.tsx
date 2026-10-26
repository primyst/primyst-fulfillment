"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Props = {
  children: React.ReactNode;
  staff: {
    firstName: string;
    lastName: string;
    role: string;
  };
};

const roleLabels: Record<string, string> = {
  OWNER: "Owner",
  ADMINISTRATOR: "Administrator",
  OPERATIONS_MANAGER: "Operations Manager",
  WAREHOUSE_STAFF: "Warehouse Staff",
  ACCOUNTANT: "Accountant",
};

export function AppShell({ children, staff }: Props) {
  const router = useRouter();
  const canManageStaff = staff.role === "OWNER" || staff.role === "ADMINISTRATOR";

  async function signOut() {
    await authClient.signOut();
    router.replace("/sign-in");
    router.refresh();
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f8", color: "#171717" }}>
      <header style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 24px",
        borderBottom: "1px solid #e5e5e5",
        background: "#fff",
      }}>
        <div>
          <strong>Primyst Fulfilment</strong>
          <div style={{ marginTop: 4, fontSize: 13, color: "#666" }}>Internal operations</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{staff.firstName} {staff.lastName}</div>
            <div style={{ fontSize: 12, color: "#666" }}>{roleLabels[staff.role] ?? staff.role}</div>
          </div>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <nav style={{
        display: "flex",
        gap: 18,
        padding: "12px 24px",
        borderBottom: "1px solid #e5e5e5",
        background: "#fff",
        fontSize: 14,
      }}>
        <a href="/">Dashboard</a>
        {canManageStaff ? <a href="/staff">Staff</a> : null}<a href="/customers">Customers</a><a href="/products">Products</a><a href="/inventory">Inventory</a><a href="/orders">Orders</a><a href="/fulfilment">Fulfilment</a>
      </nav>

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: 24 }}>
        {children}
      </main>
    </div>
  );
}
