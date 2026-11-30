import { NextResponse } from "next/server";
import { dbUnavailable, readDb, writeDb } from "@/lib/server/db";

export async function POST(req: Request) {
  const db = readDb();
  if (!db) return dbUnavailable();

  db.settings = { ...db.settings, ...(await req.json()) };
  writeDb(db);
  return NextResponse.json({ success: true, settings: db.settings });
}
