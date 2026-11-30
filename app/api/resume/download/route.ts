import { serveResume } from "@/lib/server/resume";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  return serveResume(req);
}
