"use client";

import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
  role: string;
  firstName?: string;
  lastName?: string;
};

const roleLabels: Record<string, string> = {
  OWNER: "Owner",
  ADMINISTRATOR: "Administrator",
  OPERATIONS_MANAGER: "Operations Manager",
  WAREHOUSE_STAFF: "Warehouse Staff",
  ACCOUNTANT: "Accountant",
};

const navByRole: Record<string, [string, string][]> = {
  OWNER: [["/demo/owner", "Overview"], ["/demo/owner#orders", "Orders"], ["/demo/owner#activity", "Activity"]],
  ADMINISTRATOR: [["/demo/administrator", "Overview"], ["/demo/administrator#staff", "Staff"], ["/demo/administrator#records", "Records"]],
  OPERATIONS_MANAGER: [["/demo/operations-manager", "Overview"], ["/demo/operations-manager#customers", "Customers"], ["/demo/operations-manager#orders", "Orders"], ["/demo/operations-manager#inventory", "Inventory"], ["/demo/operations-manager#fulfilment", "Fulfilment"]],
  WAREHOUSE_STAFF: [["/demo/warehouse-staff", "Queue"], ["/demo/warehouse-staff#picking", "Picking"], ["/demo/warehouse-staff#packing", "Packing"], ["/demo/warehouse-staff#dispatch", "Dispatch"]],
  ACCOUNTANT: [["/demo/accountant", "Overview"], ["/demo/accountant#payments", "Payments"], ["/demo/accountant#orders", "Orders"], ["/demo/accountant#activity", "Activity"]],
};

export function DemoShell({ children, role, firstName = "Demo", lastName = "User" }: Props) {
  const pathname = usePathname();
  const label = roleLabels[role] ?? role;
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();

  return (
    <div className="app-shell demo-workspace">
      <header className="app-header">
        <a className="brand" href="/demo">
          <div className="brand-mark">P</div>
          <div>
            <div>Primyst Fulfilment</div>
            <div className="brand-sub">Operations control centre</div>
          </div>
        </a>

        <div className="demo-user-chip">
          <span className="demo-mode-badge">DEMO MODE</span>
          <div className="user-meta">
            <div style={{ fontWeight: 700 }}>{firstName} {lastName}</div>
            <div className="user-role">{label}</div>
          </div>
          <div className="avatar">{initials}</div>
        </div>
      </header>

      <nav className="app-nav" aria-label="Demo navigation">
        {navByRole[role].map(([href, itemLabel]) => {
          const base = href.split("#")[0];
          const active = pathname === base;
          return <a key={href} className={`nav-link ${active ? "nav-link-active" : ""}`} href={href}>{itemLabel}</a>;
        })}
        <a className="nav-link" href="/demo">Change role</a>
      </nav>

      <div className="demo-banner">
        <span className="status-dot" />
        Simulated business environment · Fictional data · Actions are disabled
      </div>

      <main className="app-main">{children}</main>
    </div>
  );
}
