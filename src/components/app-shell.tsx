"use client";

import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Props = {
  children: React.ReactNode;
  staff: { firstName: string; lastName: string; role: string };
};

const roleLabels: Record<string, string> = {
  OWNER: "Owner",
  ADMINISTRATOR: "Administrator",
  OPERATIONS_MANAGER: "Operations Manager",
  WAREHOUSE_STAFF: "Warehouse Staff",
  ACCOUNTANT: "Accountant",
};

const nav = [
  ["/", "Dashboard"],
  ["/customers", "Customers"],
  ["/products", "Products"],
  ["/inventory", "Inventory"],
  ["/orders", "Orders"],
  ["/fulfilment", "Fulfilment"],
  ["/activity", "Activity"],
] as const;

export function AppShell({ children, staff }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const canManageStaff = staff.role === "OWNER" || staff.role === "ADMINISTRATOR";
  const initials = `${staff.firstName[0] ?? ""}${staff.lastName[0] ?? ""}`.toUpperCase();

  async function signOut() {
    await authClient.signOut();
    router.replace("/sign-in");
    router.refresh();
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">P</div>
          <div>
            <div>Primyst Fulfilment</div>
            <div className="brand-sub">Operations control centre</div>
          </div>
        </div>

        <div className="user-chip">
          <div className="user-meta">
            <div style={{ fontWeight: 700 }}>{staff.firstName} {staff.lastName}</div>
            <div className="user-role">{roleLabels[staff.role] ?? staff.role}</div>
          </div>
          <div className="avatar">{initials}</div>
          <button className="btn-ghost" type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <nav className="app-nav" aria-label="Primary navigation">
        {nav.map(([href, label]) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return <a key={href} className={`nav-link ${active ? "nav-link-active" : ""}`} href={href}>{label}</a>;
        })}
        {canManageStaff ? (
          <a className={`nav-link ${pathname.startsWith("/staff") ? "nav-link-active" : ""}`} href="/staff">Staff</a>
        ) : null}
      </nav>

      <main className="app-main">{children}</main>
    </div>
  );
}
