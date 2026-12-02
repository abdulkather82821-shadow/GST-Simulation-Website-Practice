import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { getDb } from "./db";

export interface SessionUser {
  id: number;
  username: string;
  role: "student" | "teacher" | "admin";
  full_name: string;
  register_number: string;
  college_name: string;
  course: string;
  semester: string;
}

export const SESSION_COOKIE_NAME = "gst_sim_session";

export function createSession(userId: number): string {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expiresAt
  );
  return token;
}

export function deleteSession(token: string): void {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function getUserFromToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.id, u.username, u.role, u.full_name, u.register_number, u.college_name, u.course, u.semester, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as (SessionUser & { expires_at: string }) | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }

  return {
    id: row.id,
    username: row.username,
    role: row.role,
    full_name: row.full_name,
    register_number: row.register_number,
    college_name: row.college_name,
    course: row.course,
    semester: row.semester,
  };
}

export function getRequestUser(req: NextRequest): SessionUser | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    const user = getUserFromToken(bearer);
    if (user) return user;
  }
  const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return getUserFromToken(cookieToken);
}

export function logActivity(
  userId: number,
  moduleId: number | null,
  action: string,
  details: string
): void {
  const db = getDb();
  db.prepare(
    "INSERT INTO activity_logs (user_id, module_id, action, details) VALUES (?, ?, ?, ?)"
  ).run(userId, moduleId, action, details);
}
