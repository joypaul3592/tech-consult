import { NextResponse } from "next/server";
import type { ConsultationInquiry } from "@/types/portfolio";
import { dbUnavailable, readDb, writeDb } from "@/lib/server/db";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Context) {
  const db = readDb();
  if (!db) return dbUnavailable();

  const { id } = await params;
  const body = (await req.json()) as Partial<ConsultationInquiry>;
  const inquiry = db.inquiries.find((i) => i.id === id);

  if (!inquiry) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  if (body.status) inquiry.status = body.status;
  if (body.adminNotes !== undefined) inquiry.adminNotes = body.adminNotes;
  writeDb(db);
  return NextResponse.json({ success: true, inquiry });
}

export async function DELETE(_req: Request, { params }: Context) {
  const db = readDb();
  if (!db) return dbUnavailable();

  const { id } = await params;
  db.inquiries = db.inquiries.filter((i) => i.id !== id);
  writeDb(db);
  return NextResponse.json({ success: true, deletedId: id });
}
