import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import type {
  AdminUser,
  BlogPost,
  CertificationItem,
  ConsultationInquiry,
  EducationItem,
  ExperienceItem,
  NotificationLog,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  SkillCategoryGroup,
} from "@/types/portfolio";

export interface AdminAccountRecord {
  user: AdminUser;
  passwordHash: string;
  isInitialized: boolean;
  createdAt: string;
}

export interface PortfolioDb {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  skills: SkillCategoryGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  blogPosts: BlogPost[];
  inquiries: ConsultationInquiry[];
  notificationLogs?: NotificationLog[];
  adminAccount?: AdminAccountRecord;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "database.json");

export function readDb(): PortfolioDb | null {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      return null;
    }
    return JSON.parse(fs.readFileSync(DB_FILE, "utf-8")) as PortfolioDb;
  } catch (err) {
    console.error("Error reading database file:", err);
    return null;
  }
}

export function writeDb(data: PortfolioDb): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error writing database file:", err);
    return false;
  }
}

// Simple hash for demonstration
export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `hash_${Math.abs(hash).toString(36)}_${password.length}`;
}

export const dbUnavailable = (message = "Database unavailable") =>
  NextResponse.json({ error: message }, { status: 500 });

/* ------------------------------------------------------------------------ */
/*  Generic CRUD handlers for the id-keyed collections                        */
/* ------------------------------------------------------------------------ */

type CollectionKey =
  | "services"
  | "projects"
  | "experience"
  | "education"
  | "certifications"
  | "blogPosts";

type IdRouteContext = { params: Promise<{ id: string }> };

/**
 * POST handler: update the item with the same id, otherwise insert it.
 * `insertAt` mirrors the original server (some lists prepend new items).
 */
export function upsertHandler(
  key: CollectionKey,
  responseKey: string,
  insertAt: "start" | "end" = "end",
) {
  return async function POST(req: Request) {
    const db = readDb();
    if (!db) return dbUnavailable();

    const item = (await req.json()) as { id: string };
    const list = db[key] as { id: string }[];
    const idx = list.findIndex((entry) => entry.id === item.id);

    if (idx >= 0) list[idx] = item;
    else if (insertAt === "start") list.unshift(item);
    else list.push(item);

    writeDb(db);
    return NextResponse.json({ success: true, [responseKey]: item });
  };
}

/** DELETE handler for `/api/<collection>/[id]`. */
export function deleteHandler(key: CollectionKey) {
  return async function DELETE(_req: Request, { params }: IdRouteContext) {
    const db = readDb();
    if (!db) return dbUnavailable();

    const { id } = await params;
    (db[key] as { id: string }[]) = (db[key] as { id: string }[]).filter(
      (entry) => entry.id !== id,
    );

    writeDb(db);
    return NextResponse.json({ success: true });
  };
}
