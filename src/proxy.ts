import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/api/auth/sign-up/email" && request.method === "POST") {
    const expectedSecret = process.env.BOOTSTRAP_SECRET;
    const providedSecret = request.headers.get("x-bootstrap-secret");

    if (!expectedSecret || providedSecret !== expectedSecret) {
      return NextResponse.json({ error: "Sign-up is disabled" }, { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/auth/sign-up/email"],
};
