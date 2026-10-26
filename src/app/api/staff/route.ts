import { NextRequest } from "next/server";
import { createStaffSchema } from "@/lib/validation/staff";
import { requireStaffManagement } from "@/lib/authorization/staff";
import { createStaff, listStaff } from "@/lib/staff/service";

export async function GET() {
  try {
    await requireStaffManagement();
    return Response.json(await listStaff());
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    return Response.json({ error: "Unable to list staff" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireStaffManagement();
    const body = createStaffSchema.parse(await request.json());
    return Response.json(await createStaff(body, actor.id), { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid staff payload" }, { status: 400 });
    }
    if (error instanceof Error && error.message === "STAFF_EMAIL_ALREADY_EXISTS") {
      return Response.json({ error: "A staff record already uses that email." }, { status: 409 });
    }
    return Response.json({ error: "Unable to create staff" }, { status: 500 });
  }
}
