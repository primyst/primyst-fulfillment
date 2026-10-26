import { NextRequest, NextResponse } from "next/server";
import { requireProductManager } from "@/lib/authorization/product";
import { updateProduct } from "@/lib/products/service";
import { updateProductSchema } from "@/lib/validation/product";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireProductManager();
    const id = (await params).id;
    const input = updateProductSchema.parse(await request.json());
    const product = await updateProduct(id, input, actor.id);
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json(product);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED")
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN")
      return NextResponse.json({ error: "You do not have permission to manage products." }, { status: 403 });
    if (error instanceof Error && error.name === "ZodError")
      return NextResponse.json({ error: "Invalid product payload." }, { status: 400 });
    if (error instanceof Error && /duplicate|unique/i.test(error.message))
      return NextResponse.json({ error: "SKU already exists." }, { status: 409 });
    return NextResponse.json({ error: "Unable to update product." }, { status: 500 });
  }
}
