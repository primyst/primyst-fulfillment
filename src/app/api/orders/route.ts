import { NextRequest, NextResponse } from "next/server";
import { requireOrderManager, requireOrderViewer } from "@/lib/authorization/order";
import { createOrder, listOrders } from "@/lib/orders/service";
import { createOrderSchema, orderListQuerySchema } from "@/lib/validation/order";

export async function GET(request: NextRequest) {
  try {
    await requireOrderViewer();
    const query = orderListQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    return NextResponse.json(await listOrders(query));
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireOrderManager();
    const input = createOrderSchema.parse(await request.json());
    return NextResponse.json(await createOrder(input, actor.id), { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN") return NextResponse.json({ error: "You do not have permission to manage orders." }, { status: 403 });
    if (error instanceof Error && error.name === "ZodError") return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
    if (error instanceof Error && error.message === "CUSTOMER_NOT_FOUND_OR_INACTIVE") return NextResponse.json({ error: "Customer not found or inactive." }, { status: 409 });
    if (error instanceof Error && error.message === "PRODUCT_INACTIVE") return NextResponse.json({ error: "One or more products are inactive." }, { status: 409 });
    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") return NextResponse.json({ error: "One or more products were not found." }, { status: 404 });
    if (error instanceof Error && error.message === "DUPLICATE_PRODUCTS") return NextResponse.json({ error: "Each product can only appear once in an order." }, { status: 400 });
    if (error instanceof Error && error.message === "DISCOUNT_EXCEEDS_SUBTOTAL") return NextResponse.json({ error: "Discount cannot exceed subtotal." }, { status: 400 });
    return NextResponse.json({ error: "Unable to create order." }, { status: 500 });
  }
}
