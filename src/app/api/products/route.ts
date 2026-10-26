import { NextRequest, NextResponse } from "next/server";
import { requireProductManager, requireProductViewer } from "@/lib/authorization/product";
import { createProduct, listCategories, listProducts } from "@/lib/products/service";
import { createProductSchema, productListQuerySchema } from "@/lib/validation/product";

export async function GET(request: NextRequest) {
  try {
    await requireProductViewer();
    const query = productListQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams.entries()));
    const [products, categories] = await Promise.all([listProducts(query), listCategories()]);
    return NextResponse.json({ products, categories });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED")
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    return NextResponse.json({ error: "Unable to load products." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireProductManager();
    const input = createProductSchema.parse(await request.json());
    return NextResponse.json(await createProduct(input, actor.id), { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED")
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    if (error instanceof Error && error.message === "FORBIDDEN")
      return NextResponse.json({ error: "You do not have permission to manage products." }, { status: 403 });
    if (error instanceof Error && error.name === "ZodError")
      return NextResponse.json({ error: "Invalid product payload." }, { status: 400 });
    if (error instanceof Error && /duplicate|unique/i.test(error.message))
      return NextResponse.json({ error: "SKU already exists." }, { status: 409 });
    return NextResponse.json({ error: "Unable to create product." }, { status: 500 });
  }
}
