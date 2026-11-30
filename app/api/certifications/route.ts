import { upsertHandler } from "@/lib/server/db";

export const POST = upsertHandler("certifications", "certification");
