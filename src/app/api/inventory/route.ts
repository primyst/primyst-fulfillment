import { NextRequest, NextResponse } from "next/server";
import { requireInventoryManager, requireInventoryViewer } from "@/lib/authorization/inventory";
import { listInventory, applyInventoryMovement } from "@/lib/inventory/service";
import { inventoryListQuerySchema, inventoryMovementSchema } from "@/lib/validation/inventory";

export async function GET(request: NextRequest) {
  try {
    await requireInventoryViewer();
    const query = inventoryListQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    return NextResponse.json(await listInventory(query));
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED")
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    return NextResponse.json({ error: "Unable to load inventory." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireInventoryManager();
    const input = inventoryMovementSchema.parse(await request.json());
    return NextResponse.json(await applyInventoryMovement(input, actor.id), { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED")
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN")
      return NextResponse.json({ error: "You do not have permission to manage inventory." }, { status: 403 });
    if (error instanceof Error && error.message === "RECEIPT_MUST_BE_POSITIVE")
      return NextResponse.json({ error: "A receipt quantity must be positive." }, { status: 400 });
    if (error instanceof Error && error.message === "INVENTORY_NOT_FOUND_OR_INSUFFICIENT")
      return NextResponse.json({ error: "Inventory not found or the adjustment would make available stock negative." }, { status: 409 });
    if (error instanceof Error && error.name === "ZodError")
      return NextResponse.json({ error: "Invalid inventory movement." }, { status: 400 });
    return NextResponse.json({ error: "Unable to update inventory." }, { status: 500 });
  }
}
