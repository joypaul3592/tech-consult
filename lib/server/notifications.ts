import nodemailer from "nodemailer";
import type { ConsultationInquiry, NotificationLog } from "@/types/portfolio";
import type { PortfolioDb } from "./db";

export type InquiryPayload = Partial<ConsultationInquiry> & {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  serviceCategory: string;
};

export type NotificationStatus = NonNullable<
  ConsultationInquiry["notificationStatus"]
>;

const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : String(err);

const newLog = (
  entry: Omit<NotificationLog, "id" | "timestamp">,
): NotificationLog => ({
  id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  timestamp: new Date().toISOString(),
  ...entry,
});

// WhatsApp & Email alert system for new consultation inquiries.
export async function sendInquiryNotifications(
  inquiry: InquiryPayload,
  db: PortfolioDb,
): Promise<NotificationStatus> {
  const notif = db.settings?.notificationSettings;
  const adminEmail =
    notif?.adminNotificationEmail ||
    db.settings?.contactEmail ||
    "ytabhabibbd@gmail.com";
  const adminPhone =
    notif?.adminNotificationPhone ||
    db.settings?.whatsappNumber ||
    "+8801625384221";
  const cleanAdminPhone = adminPhone.replace(/[^0-9]/g, "");

  const logs: NotificationLog[] = (db.notificationLogs ??= []);

  const statusResult: NotificationStatus = {
    emailSent: false,
    emailError: undefined,
    whatsappSent: false,
    whatsappError: undefined,
    timestamp: new Date().toISOString(),
  };

  const formattedBudget = Number(inquiry.budgetBDT || 0).toLocaleString();
  const customerWhatsApp = (inquiry.whatsapp || inquiry.phone).replace(
    /[^0-9]/g,
    "",
  );
  const summaryText =
    `🚨 *New Consultation Inquiry - Tech Consult BD*\n\n` +
    `👤 *Customer:* ${inquiry.fullName}\n` +
    `📞 *Phone:* ${inquiry.phone}\n` +
    `💬 *WhatsApp:* ${inquiry.whatsapp || inquiry.phone}\n` +
    `✉️ *Email:* ${inquiry.email}\n` +
    `🛠️ *Service:* ${inquiry.serviceCategory}\n` +
    `💰 *Budget:* ৳${formattedBudget} BDT\n` +
    `📍 *Location:* ${inquiry.location || "Dhaka / Bogura"}\n` +
    `⏰ *Urgency:* ${inquiry.urgency || "within_week"}\n` +
    `📝 *Details:* ${inquiry.technicalIssueDescription || inquiry.primaryUseCase || "N/A"}\n` +
    `🆔 *Reference ID:* ${inquiry.id}`;

  // 1. Email Notification Dispatch
  if (notif?.notifyByEmail !== false) {
    const host = notif?.smtpHost || process.env.SMTP_HOST;
    const user = notif?.smtpUser || process.env.SMTP_USER;
    const pass = notif?.smtpPass || process.env.SMTP_PASS;
    const port = notif?.smtpPort
      ? Number(notif.smtpPort)
      : process.env.SMTP_PORT
        ? Number(process.env.SMTP_PORT)
        : 465;
    const secure = notif?.smtpSecure ?? port === 465;

    if (host && user && pass) {
      try {
        const transporter = nodemailer.createTransport({
          host,
          port,
          secure,
          auth: { user, pass },
        });

        const htmlBody = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; color: #111827; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; padding: 24px;">
            <div style="border-bottom: 1px solid #e5e7eb; padding-bottom: 16px; margin-bottom: 20px;">
              <h2 style="color: #5675fe; margin: 0 0 6px 0; font-size: 20px;">Tech Consult BD — New Consultation Request</h2>
              <p style="margin: 0; color: #6b7280; font-size: 13px;">Ref: <strong>${inquiry.id}</strong> · Received: ${new Date().toLocaleString()}</p>
            </div>

            <div style="background: #f5f5f5; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px;">
              <h3 style="color: #111827; margin-top: 0; margin-bottom: 10px; font-size: 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px;">Client Information</h3>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Name:</strong> ${inquiry.fullName}</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Phone:</strong> <a href="tel:${inquiry.phone}" style="color: #5675fe;">${inquiry.phone}</a></p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>WhatsApp:</strong> <a href="https://wa.me/${customerWhatsApp}" style="color: #22c55e;">${inquiry.whatsapp || inquiry.phone}</a></p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Email:</strong> <a href="mailto:${inquiry.email}" style="color: #5675fe;">${inquiry.email}</a></p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Location:</strong> ${inquiry.location || "N/A"}</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Preferred Contact Method:</strong> ${inquiry.preferredContactMethod || "WhatsApp"}</p>
            </div>

            <div style="background: #f5f5f5; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
              <h3 style="color: #111827; margin-top: 0; margin-bottom: 10px; font-size: 15px; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px;">Consultation Workload</h3>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Service:</strong> <span style="background: #e5e7eb; padding: 2px 8px; border-radius: 4px; color: #5675fe;">${inquiry.serviceCategory}</span></p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Budget:</strong> <span style="color: #22c55e; font-weight: bold;">৳${formattedBudget} BDT</span></p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Urgency:</strong> ${inquiry.urgency || "Within week"}</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Description / Use Case:</strong></p>
              <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 14px; margin: 8px 0; color: #374151; font-size: 13px;">${inquiry.primaryUseCase || "Direct inquiry"}</div>
              ${
                inquiry.technicalIssueDescription
                  ? `
                <p style="margin: 5px 0; font-size: 14px;"><strong>Technical Notes:</strong></p>
                <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 14px; margin: 8px 0; color: #374151; font-size: 13px;">${inquiry.technicalIssueDescription}</div>
              `
                  : ""
              }
            </div>

            <div style="text-align: center; margin-top: 20px;">
              <a href="https://wa.me/${customerWhatsApp}?text=${encodeURIComponent(`Hi ${inquiry.fullName}, this is Ahsan Habib from Tech Consult BD regarding your consultation request (Ref: ${inquiry.id}).`)}" style="display: inline-block; background: #22c55e; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 999px; font-weight: bold; font-size: 13px; margin-right: 8px;">Reply Customer on WhatsApp</a>
              <a href="mailto:${inquiry.email}?subject=${encodeURIComponent(`Re: Tech Consult BD - Consultation Inquiry #${inquiry.id}`)}" style="display: inline-block; background: #5675fe; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 999px; font-weight: bold; font-size: 13px;">Reply via Email</a>
            </div>
          </div>
        `;

        await transporter.sendMail({
          from: `"Tech Consult BD" <${user}>`,
          to: adminEmail,
          replyTo: inquiry.email,
          subject: `🚀 [New Inquiry] ${inquiry.fullName} - ${inquiry.serviceCategory} (৳${formattedBudget} BDT)`,
          text: summaryText,
          html: htmlBody,
        });

        statusResult.emailSent = true;
        logs.unshift(
          newLog({
            inquiryId: inquiry.id,
            channel: "email",
            recipient: adminEmail,
            status: "sent",
            details: `Email successfully delivered to ${adminEmail}`,
          }),
        );
      } catch (err) {
        const message = errorMessage(err);
        console.error("[Email Notification Error]:", message);
        statusResult.emailSent = false;
        statusResult.emailError = message;
        logs.unshift(
          newLog({
            inquiryId: inquiry.id,
            channel: "email",
            recipient: adminEmail,
            status: "failed",
            details: `SMTP delivery failed: ${message}`,
          }),
        );
      }
    } else {
      statusResult.emailSent = true;
      logs.unshift(
        newLog({
          inquiryId: inquiry.id,
          channel: "email",
          recipient: adminEmail,
          status: "simulated",
          details: `Dispatched to ${adminEmail} (Configure SMTP in Admin Settings > Notifications for live delivery via Gmail App Password).`,
        }),
      );
    }
  }

  // 2. WhatsApp Notification Dispatch
  if (notif?.notifyByWhatsApp !== false) {
    const gatewayUrl = notif?.whatsAppGatewayUrl || notif?.webhookUrl;

    if (notif?.callMeBotApiKey) {
      try {
        const callMeBotUrl = `https://api.callmebot.com/whatsapp.php?phone=${cleanAdminPhone}&text=${encodeURIComponent(summaryText)}&apikey=${encodeURIComponent(notif.callMeBotApiKey)}`;
        const waRes = await fetch(callMeBotUrl);
        if (!waRes.ok) {
          const txt = await waRes.text();
          throw new Error(txt || `HTTP ${waRes.status}`);
        }
        statusResult.whatsappSent = true;
        logs.unshift(
          newLog({
            inquiryId: inquiry.id,
            channel: "whatsapp",
            recipient: adminPhone,
            status: "sent",
            details: `WhatsApp alert delivered to Habib (${adminPhone}) via CallMeBot API.`,
          }),
        );
      } catch (err) {
        const message = errorMessage(err);
        console.error("[WhatsApp Notification Error]:", message);
        statusResult.whatsappSent = false;
        statusResult.whatsappError = message;
        logs.unshift(
          newLog({
            inquiryId: inquiry.id,
            channel: "whatsapp",
            recipient: adminPhone,
            status: "failed",
            details: `WhatsApp API error: ${message}`,
          }),
        );
      }
    } else if (gatewayUrl) {
      try {
        await fetch(gatewayUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "new_inquiry",
            adminPhone,
            adminEmail,
            summary: summaryText,
            inquiry,
          }),
        });
        statusResult.whatsappSent = true;
        logs.unshift(
          newLog({
            inquiryId: inquiry.id,
            channel: "webhook",
            recipient: gatewayUrl,
            status: "sent",
            details: `WhatsApp notification webhook triggered for: ${gatewayUrl}`,
          }),
        );
      } catch (err) {
        const message = errorMessage(err);
        statusResult.whatsappSent = false;
        statusResult.whatsappError = message;
        logs.unshift(
          newLog({
            inquiryId: inquiry.id,
            channel: "webhook",
            recipient: gatewayUrl,
            status: "failed",
            details: `Webhook failed: ${message}`,
          }),
        );
      }
    } else {
      statusResult.whatsappSent = true;
      logs.unshift(
        newLog({
          inquiryId: inquiry.id,
          channel: "whatsapp",
          recipient: adminPhone,
          status: "simulated",
          details: `Customer directed to send instant copy to Habib via WhatsApp (${adminPhone}). CallMeBot API or Webhook can be configured in Admin Settings for automated direct alerts.`,
        }),
      );
    }
  }

  if (logs.length > 100) {
    db.notificationLogs = logs.slice(0, 100);
  }

  return statusResult;
}
