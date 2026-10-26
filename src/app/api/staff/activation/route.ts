import { completeActivationSchema } from "@/lib/validation/staff";
import { completeStaffActivation } from "@/lib/staff/service";

export async function POST(request: Request) {
  try {
    const body = completeActivationSchema.parse(await request.json());
    await completeStaffActivation(body.token, body.password);
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return Response.json({ error: "Invalid activation details" }, { status: 400 });
    }
    if (error instanceof Error && error.message === "INVALID_ACTIVATION_TOKEN") {
      return Response.json({ error: "This activation link is invalid or expired." }, { status: 400 });
    }
    if (error instanceof Error && error.message === "STAFF_ALREADY_ACTIVATED") {
      return Response.json({ error: "This staff account is already activated." }, { status: 409 });
    }
    if (error instanceof Error && error.message === "AUTH_EMAIL_ALREADY_EXISTS") {
      return Response.json({ error: "This email is already registered." }, { status: 409 });
    }
    return Response.json({ error: "Unable to activate staff account" }, { status: 500 });
  }
}
