import { NextRequest } from "next/server";
import { requireStaffManagement } from "@/lib/authorization/staff";
import { createActivationToken } from "@/lib/staff/service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireStaffManagement();
    const { id } = await context.params;
    const result = await createActivationToken(id, actor.id);

    if (result.kind === "reactivated") {
      return Response.json({ staff: result.staff, activated: true });
    }

    const activationUrl = new URL("/activate-staff", request.url);
    activationUrl.searchParams.set("token", result.token);

    return Response.json({
      staff: result.staff,
      activated: false,
      activationUrl: activationUrl.toString(),
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return Response.json({ error: "Authentication required" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (error instanceof Error && error.message === "STAFF_NOT_FOUND") {
      return Response.json({ error: "Staff not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "OWNER_PROTECTED") {
      return Response.json({ error: "The Owner account cannot be modified here." }, { status: 403 });
    }
    return Response.json({ error: "Unable to activate staff" }, { status: 500 });
  }
}
