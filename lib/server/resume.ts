import fs from "node:fs";
import path from "node:path";

const RESUME_DIR = path.join(process.cwd(), "public", "assets", "aistudio");
const CANDIDATE_FILES = [
  "Ahsan_Habib_Resume_distilled.pdf",
  "Ahsan_Habib_Resume.pdf",
  "Ahsan_Habib_Resume_c09be410.pdf",
].map((name) => path.join(RESUME_DIR, name));

// Resume download & serving (PDF with proper attachment / inline headers).
export function serveResume(req: Request): Response {
  const targetFile = CANDIDATE_FILES.find((f) => fs.existsSync(f));
  if (!targetFile) {
    return new Response("Resume file not found", { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const isView =
    searchParams.get("view") === "true" ||
    searchParams.get("inline") === "true";
  const file = fs.readFileSync(targetFile);

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(file.byteLength),
      "Content-Disposition": `${isView ? "inline" : "attachment"}; filename="Ahsan_Habib_Resume.pdf"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
