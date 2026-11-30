import { upsertHandler } from "@/lib/server/db";

export const POST = upsertHandler("projects", "project");
