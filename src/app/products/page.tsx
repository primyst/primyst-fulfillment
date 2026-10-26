import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { listCategories, listProducts } from "@/lib/products/service";
import { AppShell } from "@/components/app-shell";
import { ProductManager } from "./product-manager";

export default async function ProductsPage() {
  const actor = await getAuthenticatedStaff();
  if (!actor) redirect("/sign-in");

  const [products, categories] = await Promise.all([
    listProducts({ limit: 50, offset: 0 }),
    listCategories(),
  ]);

  const canManage = ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER"].includes(actor.role);

  return (
    <AppShell staff={actor}>
      <ProductManager initialProducts={products} categories={categories} canManage={canManage} />
    </AppShell>
  );
}
