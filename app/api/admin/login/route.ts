import { NextResponse } from "next/server";
import { dbUnavailable, hashPassword, readDb, writeDb } from "@/lib/server/db";

export async function POST(req: Request) {
  const db = readDb();
  if (!db) return dbUnavailable();

  const { email, password } = (await req.json()) as {
    email?: string;
    password?: string;
  };
  const normalizedEmail = email?.trim().toLowerCase();

  // Check stored master account
  const stored = db.adminAccount;
  if (!stored || !stored.isInitialized) {
    if (
      (normalizedEmail === "ytabhabibbd@gmail.com" ||
        normalizedEmail === "admin@habib.tech") &&
      password === "admin123"
    ) {
      db.adminAccount = {
        user: {
          id: "admin-master",
          name: "Habib",
          email: normalizedEmail,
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
    return NextResponse.json(
      { error: "Admin account not initialized yet" },
      { status: 400 },
    );
  }

  if (stored.user.email.toLowerCase() !== normalizedEmail) {
    return NextResponse.json(
      { error: "Invalid administrator email address" },
      { status: 401 },
    );
  }

  if (stored.passwordHash !== hashPassword(password ?? "")) {
    return NextResponse.json(
      { error: "Incorrect administrator password" },
      { status: 401 },
    );
  }

  stored.user.lastLoginAt = new Date().toISOString();
  writeDb(db);
  return NextResponse.json({ success: true, user: stored.user });
}
