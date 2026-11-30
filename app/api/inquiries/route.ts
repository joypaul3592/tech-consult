import { NextResponse } from "next/server";
import type { ConsultationInquiry } from "@/types/portfolio";
import { dbUnavailable, readDb, writeDb } from "@/lib/server/db";
import {
  sendInquiryNotifications,
  type InquiryPayload,
} from "@/lib/server/notifications";

export async function POST(req: Request) {
  const db = readDb();
  if (!db) return dbUnavailable();

  const body = (await req.json()) as InquiryPayload;
  const inquiry = {
    ...body,
    id: body.id || `inq-${Date.now()}`,
    status: body.status || "new",
    createdAt: body.createdAt || new Date().toISOString(),
  } as ConsultationInquiry;

  // Dispatch live WhatsApp & Email notifications
  const notificationStatus = await sendInquiryNotifications(inquiry, db);
  inquiry.notificationStatus = notificationStatus;

  const existingIdx = db.inquiries.findIndex((i) => i.id === inquiry.id);
  if (existingIdx >= 0) db.inquiries[existingIdx] = inquiry;
  else db.inquiries.unshift(inquiry);

  writeDb(db);
  return NextResponse.json({ success: true, inquiry, notificationStatus });
}
