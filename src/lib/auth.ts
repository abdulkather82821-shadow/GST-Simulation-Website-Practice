import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { getDb, hashPassword } from "./db";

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

interface SignedSessionPayload extends SessionUser {
  v: 1;
  exp: number;
  jti: string;
  synced?: boolean;
}

export const SESSION_COOKIE_NAME = "gst_sim_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "gst_sim_portal_hmac_secret_2026_v1_salem_tn_india"
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function isValidRole(role: unknown): role is SessionUser["role"] {
  return role === "student" || role === "teacher" || role === "admin";
}

export function createSessionForUser(
  user: SessionUser,
  options?: { synced?: boolean }
): string {
  const payload: SignedSessionPayload = {
    v: 1,
    id: user.id,
    username: user.username,
    role: user.role,
    full_name: user.full_name,
    register_number: user.register_number,
    college_name: user.college_name,
    course: user.course,
    semester: user.semester,
    exp: Date.now() + SESSION_TTL_MS,
    jti: crypto.randomBytes(8).toString("hex"),
    ...(options?.synced ? { synced: true } : {}),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigB64 = signPayload(payloadB64);
  return `${payloadB64}.${sigB64}`;
}

export function createSession(userId: number): string {
  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, username, role, full_name, register_number, college_name, course, semester
       FROM users WHERE id = ?`
    )
    .get(userId) as SessionUser | undefined;

  if (user) {
    return createSessionForUser(user);
  }

  // Fallback opaque session if user row wasn't resolved
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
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
  if (token.includes(".")) {
    try {
      db.exec(
        "CREATE TABLE IF NOT EXISTS revoked_tokens (token_hash TEXT PRIMARY KEY, expires_at TEXT NOT NULL)"
      );
      const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
      db.prepare(
        "INSERT OR IGNORE INTO revoked_tokens (token_hash, expires_at) VALUES (?, ?)"
      ).run(hashToken(token), expiresAt);
    } catch {
      // ignore
    }
  }
}

function verifySignedToken(token: string): SignedSessionPayload | null {
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;
  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (sigB64.includes(".")) return null;

  const expectedSig = signPayload(payloadB64);
  const providedBuf = Buffer.from(sigB64, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SignedSessionPayload;
    if (
      !parsed ||
      parsed.v !== 1 ||
      typeof parsed.username !== "string" ||
      !parsed.username ||
      !isValidRole(parsed.role) ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function resolveOrRehydrateUser(payload: SignedSessionPayload): SessionUser | null {
  const db = getDb();

  let row = db
    .prepare(
      `SELECT id, username, role, full_name, register_number, college_name, course, semester
       FROM users WHERE LOWER(username) = LOWER(?)`
    )
    .get(payload.username) as SessionUser | undefined;

  if (!row) {
    // Rehydrate user in a fresh serverless container's /tmp SQLite DB
    // so foreign-keyed inserts (submissions, assessments, activity logs) succeed.
    const placeholderHash = hashPassword(
      `rehydrated:${crypto.randomBytes(16).toString("hex")}`
    );
    const idTaken = db
      .prepare("SELECT id FROM users WHERE id = ?")
      .get(payload.id);

    try {
      if (!idTaken && Number.isInteger(payload.id) && payload.id > 0) {
        db.prepare(
          `INSERT INTO users (id, username, password_hash, role, full_name, register_number, college_name, course, semester)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          payload.id,
          payload.username,
          placeholderHash,
          payload.role,
          payload.full_name || payload.username,
          payload.register_number || "PORTAL-USER",
          payload.college_name || "GST Simulation Portal",
          payload.course || "Commerce & Taxation",
          payload.semester || "Active"
        );
      } else {
        db.prepare(
          `INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          payload.username,
          placeholderHash,
          payload.role,
          payload.full_name || payload.username,
          payload.register_number || "PORTAL-USER",
          payload.college_name || "GST Simulation Portal",
          payload.course || "Commerce & Taxation",
          payload.semester || "Active"
        );
      }
    } catch {
      // Ignore concurrent insert race and re-select below
    }

    row = db
      .prepare(
        `SELECT id, username, role, full_name, register_number, college_name, course, semester
         FROM users WHERE LOWER(username) = LOWER(?)`
      )
      .get(payload.username) as SessionUser | undefined;
  } else if (payload.synced) {
    // Sync non-privilege profile fields updated on another serverless container
    if (
      row.full_name !== payload.full_name ||
      row.register_number !== payload.register_number ||
      row.college_name !== payload.college_name ||
      row.course !== payload.course ||
      row.semester !== payload.semester
    ) {
      db.prepare(
        `UPDATE users
         SET full_name = ?, register_number = ?, college_name = ?, course = ?, semester = ?
         WHERE id = ?`
      ).run(
        payload.full_name,
        payload.register_number,
        payload.college_name,
        payload.course,
        payload.semester,
        row.id
      );
      row = {
        ...row,
        full_name: payload.full_name,
        register_number: payload.register_number,
        college_name: payload.college_name,
        course: payload.course,
        semester: payload.semester,
      };
    }
  }

  return row || null;
}

export function getUserFromToken(token: string | undefined | null): SessionUser | null {
  if (!token) return null;

  // 1. Stateless HMAC-SHA256 signed session token (works across all serverless instances)
  if (token.includes(".")) {
    const payload = verifySignedToken(token);
    if (!payload) return null;

    const db = getDb();
    try {
      const revoked = db
        .prepare("SELECT token_hash FROM revoked_tokens WHERE token_hash = ?")
        .get(hashToken(token));
      if (revoked) return null;
    } catch {
      // ignore if revoked_tokens table isn't created yet
    }

    return resolveOrRehydrateUser(payload);
  }

  // 2. Legacy opaque session token fallback (DB sessions table)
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
