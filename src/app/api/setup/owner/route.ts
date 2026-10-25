import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { staff } from "@/db/schema";

const bootstrapSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  password: z.string().min(12).max(128),
});

function secretsMatch(provided: string, expected: string) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const expectedSecret = process.env.BOOTSTRAP_SECRET;
  const providedSecret = request.headers.get("x-bootstrap-secret");

  if (!expectedSecret || !providedSecret || !secretsMatch(providedSecret, expectedSecret)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const existingOwner = await db
    .select({ id: staff.id })
    .from(staff)
    .where(eq(staff.role, "OWNER"))
    .limit(1);

  if (existingOwner.length) {
    return Response.json({ error: "Owner already provisioned" }, { status: 409 });
  }

  try {
    const body = bootstrapSchema.parse(await request.json());

    const signup = await auth.api.signUpEmail({
      body: {
        name: `${body.firstName} ${body.lastName}`,
        email: body.email,
        password: body.password,
      },
      headers: new Headers({ "x-bootstrap-secret": expectedSecret }),
    });

    await db.insert(staff).values({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      role: "OWNER",
      status: "ACTIVE",
      authUserId: signup.user.id,
    });

    return Response.json({
      ok: true,
      message: "Owner provisioned. Sign in through the normal auth flow.",
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid bootstrap payload" }, { status: 400 });
    }

    return Response.json({ error: "Unable to provision owner" }, { status: 500 });
  }
}
