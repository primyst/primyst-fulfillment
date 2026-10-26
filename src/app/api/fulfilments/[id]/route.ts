import { NextResponse } from "next/server";
import { requireFulfilmentManager, requireFulfilmentViewer } from "@/lib/authorization/fulfilment";
import { getFulfilment, updateFulfilment } from "@/lib/fulfilments/service";
import { updateFulfilmentSchema } from "@/lib/validation/fulfilment";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireFulfilmentManager();
    const parsed = updateFulfilmentSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid fulfilment details." }, { status: 400 });

    const id = (await params).id;
    const result = await updateFulfilment(id, parsed.data, actor.id);
    if (!result) return NextResponse.json({ error: "Fulfilment not found." }, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "AUTHENTICATION_REQUIRED") return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (message === "FORBIDDEN") return NextResponse.json({ error: "You do not have permission to manage fulfilment." }, { status: 403 });
    if (message === "INVALID_FULFILMENT_TRANSITION") return NextResponse.json({ error: "Invalid fulfilment status transition." }, { status: 409 });
    if (message === "ASSIGNEE_REQUIRED") return NextResponse.json({ error: "Assign a warehouse staff member before starting picking." }, { status: 409 });
    if (message === "MUST_BE_DISPATCHED") return NextResponse.json({ error: "A fulfilment must be dispatched before it can be delivered." }, { status: 409 });
    if (message === "INVENTORY_DISPATCH_CONFLICT") return NextResponse.json({ error: "Inventory could not be dispatched safely." }, { status: 409 });
    return NextResponse.json({ error: "Unable to update fulfilment." }, { status: 500 });
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireFulfilmentViewer();
    const result = await getFulfilment((await params).id);
    if (!result) return NextResponse.json({ error: "Fulfilment not found." }, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to load fulfilment." }, { status: 500 });
  }
}
