import { NextRequest, NextResponse } from "next/server";
import { requireOrderManager } from "@/lib/authorization/order";
import { submitOrderForPayment } from "@/lib/orders/service";

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireOrderManager();
    const order = await submitOrderForPayment((await params).id, actor.id);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json(order);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "You do not have permission to manage orders." }, { status: 403 });
    if (error instanceof Error && error.message === "ORDER_NOT_DRAFT") return NextResponse.json({ error: "Only draft orders can be submitted for payment." }, { status: 409 });
    return NextResponse.json({ error: "Unable to submit order." }, { status: 500 });
  }
}
