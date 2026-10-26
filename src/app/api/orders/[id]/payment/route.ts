import { NextResponse } from "next/server";
import { requirePaymentManager } from "@/lib/authorization/payment";
import { createCheckoutSession } from "@/lib/payments/service";

export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requirePaymentManager();
    const result = await createCheckoutSession((await params).id, actor.id);

    if (!result) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      checkoutUrl: result.checkoutUrl,
      payment: result.payment,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "You do not have permission to initiate payments." }, { status: 403 });
    }

    if (error instanceof Error && error.message === "ORDER_NOT_AWAITING_PAYMENT") {
      return NextResponse.json({ error: "Order is not awaiting payment." }, { status: 409 });
    }

    if (error instanceof Error && error.message === "ORDER_ALREADY_PAID") {
      return NextResponse.json({ error: "Order has already been paid." }, { status: 409 });
    }

    if (error instanceof Error && error.message === "ORDER_AMOUNT_INVALID") {
      return NextResponse.json({ error: "Order total must be greater than zero." }, { status: 400 });
    }

    if (error instanceof Error && error.message === "ORDER_ITEMS_MISSING") {
      return NextResponse.json({ error: "Order has no items." }, { status: 409 });
    }

    if (error instanceof Error && error.message === "APP_URL_NOT_CONFIGURED") {
      return NextResponse.json({ error: "Payment configuration is incomplete." }, { status: 500 });
    }

    return NextResponse.json({ error: "Unable to start payment." }, { status: 500 });
  }
}
