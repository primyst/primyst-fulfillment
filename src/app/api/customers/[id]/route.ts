import { NextRequest } from "next/server";
import { getCustomer, updateCustomer } from "@/lib/customers/service";
import { updateCustomerSchema } from "@/lib/validation/customer";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await getAuthenticatedStaff())) throw new Error("AUTHENTICATION_REQUIRED");
    const { id } = await params;
    const customer = await getCustomer(id);
    if (!customer) return Response.json({ error: "Customer not found" }, { status: 404 });
    return Response.json(customer);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    return Response.json({ error: "Unable to get customer" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedStaff();
    if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
    const { id } = await params;
    const body = updateCustomerSchema.parse(await request.json());
    const customer = await updateCustomer(id, body, actor.id);
    if (!customer) return Response.json({ error: "Customer not found" }, { status: 404 });
    return Response.json(customer);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid customer payload" }, { status: 400 });
    }
    return Response.json({ error: "Unable to update customer" }, { status: 500 });
  }
}
