import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { staff } from "@/db/schema";
import { OwnerForm } from "./owner-form";

export default async function OwnerSetupPage() {
  const owner = await db
    .select({ id: staff.id })
    .from(staff)
    .where(eq(staff.role, "OWNER"))
    .limit(1);

  if (owner.length > 0) {
    redirect("/sign-in");
  }

  return (
    <main>
      <h1>Create Owner account</h1>
      <p>This setup is available only before the first Owner account exists.</p>
      <OwnerForm />
    </main>
  );
}
