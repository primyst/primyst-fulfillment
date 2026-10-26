import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as appSchema from "@/db/schema";
import * as authSchema from "@/db/auth-schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured");
}

const sql = postgres(databaseUrl, {
  max: 1,
  prepare: false,
});

export const db = drizzle(sql, {
  schema: { ...appSchema, ...authSchema },
});
