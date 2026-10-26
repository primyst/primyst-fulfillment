import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { listCustomers } from "@/lib/customers/service";
import { AppShell } from "@/components/app-shell";
import { CustomerManager } from "./customer-manager";

export default async function CustomersPage() {
  const staff = await getAuthenticatedStaff();
  if (!staff) redirect("/sign-in");

  const customers = await listCustomers({ limit: 25, offset: 0 });

  return (
    <AppShell staff={staff}>
      <CustomerManager
        initialCustomers={customers}
        canManage={["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER"].includes(staff.role)}
      />
    </AppShell>
  );
}
