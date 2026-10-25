import { NextRequest } from "next/server";
import { createCustomerSchema, customerListQuerySchema } from "@/lib/validation/customer";
import { getAuthenticatedStaff } from "@/lib/auth/get-staff";
import { createCustomer, listCustomers } from "@/lib/customers/service";


export async function GET(request: NextRequest) {
  try {
    if (!(await getAuthenticatedStaff())) throw new Error("AUTHENTICATION_REQUIRED");
    const query = customerListQuerySchema.parse({
      search: request.nextUrl.searchParams.get("search") ?? undefined,
      status: request.nextUrl.searchParams.get("status") ?? undefined,
      limit: request.nextUrl.searchParams.get("limit") ?? undefined,
      offset: request.nextUrl.searchParams.get("offset") ?? undefined,
    });
    return Response.json(await listCustomers(query));
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid query parameters" }, { status: 400 });
    }
    return Response.json({ error: "Unable to list customers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await getAuthenticatedStaff();
    if (!actor) throw new Error("AUTHENTICATION_REQUIRED");
    const body = createCustomerSchema.parse(await request.json());
    return Response.json(await createCustomer(body, actor.id), { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid customer payload" }, { status: 400 });
    }
    return Response.json({ error: "Unable to create customer" }, { status: 500 });
  }
}
