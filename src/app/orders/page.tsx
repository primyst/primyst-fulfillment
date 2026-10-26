import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { listCustomers } from "@/lib/customers/service";
import { listProducts } from "@/lib/products/service";
import { listOrders } from "@/lib/orders/service";
import { AppShell } from "@/components/app-shell";
import { OrderManager } from "./order-manager";

export default async function OrdersPage() {
  const actor = await getAuthenticatedStaff();
  if (!actor) redirect("/sign-in");
  const [customers, products, orders] = await Promise.all([
    listCustomers({ limit: 100, offset: 0 }),
    listProducts({ status: "ACTIVE", limit: 100, offset: 0 }),
    listOrders({ limit: 50, offset: 0 }),
  ]);
  const canManage = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "ACCOUNTANT"].includes(actor.role);
  const serializedOrders = orders.map((order) => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
  }));
  return <AppShell staff={actor}><OrderManager initialOrders={serializedOrders} customers={customers} products={products} canManage={canManage} /></AppShell>;
}
