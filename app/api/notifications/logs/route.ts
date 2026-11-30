import { NextResponse } from "next/server";
import { dbUnavailable, readDb } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  if (!db) return dbUnavailable();
  return NextResponse.json({ success: true, logs: db.notificationLogs || [] });
}
