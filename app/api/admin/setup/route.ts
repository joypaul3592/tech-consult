import { NextResponse } from "next/server";
import { dbUnavailable, hashPassword, readDb, writeDb } from "@/lib/server/db";

export async function POST(req: Request) {
  const db = readDb();
  if (!db) return dbUnavailable();

  const { name, email, password } = (await req.json()) as {
    name?: string;
    email?: string;
    password?: string;
  };
  if (!name || !email || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Invalid details or password too short" },
      { status: 400 },
    );
  }

  db.adminAccount = {
    user: {
      id: "admin-master",
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: "super_admin",
      lastLoginAt: new Date().toISOString(),
    },
    passwordHash: hashPassword(password),
    isInitialized: true,
    createdAt: new Date().toISOString(),
  };
  writeDb(db);
  return NextResponse.json({ success: true, user: db.adminAccount.user });
}
