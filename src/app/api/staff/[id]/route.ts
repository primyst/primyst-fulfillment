import { NextRequest } from "next/server";
import { updateStaffSchema } from "@/lib/validation/staff";
import { requireStaffManagement } from "@/lib/authorization/staff";
import { updateStaff } from "@/lib/staff/service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireStaffManagement();
    const { id } = await context.params;
    const body = updateStaffSchema.parse(await request.json());
    const updated = await updateStaff(id, body, actor.id);

    if (!updated) {
      return Response.json({ error: "Staff not found" }, { status: 404 });
    }

    return Response.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (error instanceof Error && error.message === "OWNER_PROTECTED") {
      return Response.json({ error: "The Owner account cannot be modified here." }, { status: 403 });
    }
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid staff update" }, { status: 400 });
    }
    return Response.json({ error: "Unable to update staff" }, { status: 500 });
  }
}
