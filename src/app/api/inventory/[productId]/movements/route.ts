import { NextRequest, NextResponse } from "next/server";
import { requireInventoryViewer } from "@/lib/authorization/inventory";
import { listMovements } from "@/lib/inventory/service";

export async function GET(request: NextRequest, { params }: { params: Promise<{ productId: string }> }) {
  try {
    await requireInventoryViewer();
    const productId = (await params).productId;
    return NextResponse.json(await listMovements(productId));
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED")
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    return NextResponse.json({ error: "Unable to load inventory history." }, { status: 500 });
  }
}
