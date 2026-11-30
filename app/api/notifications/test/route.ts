import { NextResponse } from "next/server";
import { dbUnavailable, readDb, writeDb } from "@/lib/server/db";
import {
  sendInquiryNotifications,
  type InquiryPayload,
} from "@/lib/server/notifications";

export async function POST() {
  const db = readDb();
  if (!db) return dbUnavailable();

  const testInquiry: InquiryPayload = {
    id: `test-${Date.now()}`,
    fullName: "Test Customer (System Verification)",
    email: "test@example.com",
    phone: "+880 1700 000000",
    whatsapp: "+880 1700 000000",
    serviceCategory: "Custom PC Build Consultation",
    budgetBDT: 120000,
    primaryUseCase: "Testing instant notification delivery for Tech Consult BD",
    technicalIssueDescription:
      "Verification test triggered from Admin Settings panel.",
    location: "Bogura / Dhaka",
    urgency: "immediate_48h",
    preferredContactMethod: "whatsapp",
    createdAt: new Date().toISOString(),
  };

  const result = await sendInquiryNotifications(testInquiry, db);
  writeDb(db);
  return NextResponse.json({
    success: true,
    result,
    logs: db.notificationLogs?.slice(0, 10) || [],
  });
}
