import { NextResponse } from "next/server";
import { requirePaymentManager } from "@/lib/authorization/payment";
import { confirmOrderPayment } from "@/lib/payments/service";
import { confirmPaymentSchema } from "@/lib/validation/payment";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requirePaymentManager();
    const body = await request.json();
    const parsed = confirmPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment details." }, { status: 400 });
    }

    const result = await confirmOrderPayment((await params).id, actor.id, parsed.data);

    if (!result) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "You do not have permission to confirm payments." }, { status: 403 });
    }

    if (error instanceof Error && error.message === "ORDER_NOT_AWAITING_PAYMENT") {
      return NextResponse.json({ error: "Order is not awaiting payment." }, { status: 409 });
    }

    if (error instanceof Error && error.message === "ORDER_ALREADY_PAID") {
      return NextResponse.json({ error: "Order has already been paid." }, { status: 409 });
    }

    if (error instanceof Error && error.message === "ORDER_ITEMS_MISSING") {
      return NextResponse.json({ error: "Order has no items." }, { status: 409 });
    }

    if (error instanceof Error && error.message === "INSUFFICIENT_INVENTORY") {
      return NextResponse.json({ error: "Insufficient inventory to reserve this order." }, { status: 409 });
    }

    return NextResponse.json({ error: "Unable to confirm payment." }, { status: 500 });
  }
}
