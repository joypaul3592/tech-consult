import { upsertHandler } from "@/lib/server/db";

export const POST = upsertHandler("blogPosts", "post", "start");
