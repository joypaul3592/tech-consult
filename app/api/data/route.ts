import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";

export const dynamic = "force-dynamic";

// GET full data (public & admin sync). The admin password hash is never sent.
export async function GET() {
  const db = readDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database not initialized" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ...db,
    adminAccount: {
      user: db.adminAccount?.user,
      isInitialized: db.adminAccount?.isInitialized || false,
    },
  });
}
