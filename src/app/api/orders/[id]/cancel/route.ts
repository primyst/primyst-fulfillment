import { NextRequest, NextResponse } from "next/server";
import { requireOrderManager } from "@/lib/authorization/order";
import { cancelOrder } from "@/lib/orders/service";

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireOrderManager();
    const order = await cancelOrder((await params).id, actor.id);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "You do not have permission to manage orders." }, { status: 403 });
    if (error instanceof Error && error.message === "ORDER_CANNOT_BE_CANCELLED") return NextResponse.json({ error: "Paid or refunded orders cannot be cancelled." }, { status: 409 });
    return NextResponse.json({ error: "Unable to cancel order." }, { status: 500 });
  }
}
