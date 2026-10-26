import { NextResponse } from "next/server";
import { requireFulfilmentViewer } from "@/lib/authorization/fulfilment";
import { listFulfilments } from "@/lib/fulfilments/service";

export async function GET(request: Request) {
  try {
    await requireFulfilmentViewer();
    const url = new URL(request.url);
    const limit = Math.min(Number(url.searchParams.get("limit") ?? 50), 100);
    const offset = Math.max(Number(url.searchParams.get("offset") ?? 0), 0);
    const fulfilmentRows = await listFulfilments(Number.isFinite(limit) ? limit : 50, Number.isFinite(offset) ? offset : 0);
    return NextResponse.json(fulfilmentRows);
  } catch (error) {
    if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to load fulfilments." }, { status: 500 });
  }
}
