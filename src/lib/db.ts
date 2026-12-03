import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";
import { createClient, type Client as LibsqlClient, type InValue } from "@libsql/client";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "gst-sim-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "gst_sim.db");

export type DbDriver = "postgres" | "libsql" | "sqlite";

export interface RunResult {
  lastInsertRowid: number;
  changes: number;
}

export interface PreparedStatement {
  get<T = Record<string, unknown>>(...params: unknown[]): Promise<T | undefined>;
  all<T = Record<string, unknown>>(...params: unknown[]): Promise<T[]>;
  run(...params: unknown[]): Promise<RunResult>;
}

export interface DbClient {
  driver: DbDriver;
  prepare(sql: string): PreparedStatement;
  exec(sql: string): Promise<void>;
}

declare global {
  var __gstSimDbPromise: Promise<DbClient> | undefined;
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(`gst_sim_salt_2026:${password}`).digest("hex");
}

function getPostgresUrl(): string | undefined {
  const candidates = [
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.DATABASE_URL,
  ];
  for (const c of candidates) {
    if (c && /^postgres(ql)?:\/\//i.test(c.trim())) {
      return c.trim();
    }
  }
  return undefined;
}

function getLibsqlConfig(): { url: string; authToken?: string } | undefined {
  const candidates = [
    process.env.TURSO_DATABASE_URL,
    process.env.LIBSQL_URL,
    process.env.DATABASE_URL,
  ];
  for (const c of candidates) {
    if (c && /^(libsql|https?|file):/i.test(c.trim())) {
      return {
        url: c.trim(),
        authToken: process.env.TURSO_AUTH_TOKEN || process.env.LIBSQL_AUTH_TOKEN || undefined,
      };
    }
  }
  return undefined;
}

export function getStorageStatus(): { driver: DbDriver; persistent: boolean } {
  if (getPostgresUrl()) return { driver: "postgres", persistent: true };
  if (getLibsqlConfig()) return { driver: "libsql", persistent: true };
  return { driver: "sqlite", persistent: !process.env.VERCEL };
}

const TABLES_WITH_ID = new Set([
  "users",
  "exercise_submissions",
  "assessment_attempts",
  "gst_registrations",
  "gst_invoices",
  "gst_ewaybills",
  "purchase_register",
  "assignments",
  "activity_logs",
  "gst_challans",
  "gst_returns_filed",
]);

export function adaptSqlForPostgres(rawSql: string, forInsertRun = false): string {
  let sql = rawSql.replace(/datetime\s*\(\s*'now'\s*\)/gi, "CURRENT_TIMESTAMP");

  let hadInsertIgnore = false;
  if (/^\s*INSERT\s+OR\s+IGNORE\s+INTO\s+/i.test(sql)) {
    hadInsertIgnore = true;
    sql = sql.replace(/^\s*INSERT\s+OR\s+IGNORE\s+INTO\s+/i, "INSERT INTO ");
  }

  // Replace ? placeholders with $1, $2, ... outside single-quoted literals
  let out = "";
  let paramIdx = 1;
  let inString = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inString && sql[i + 1] === "'") {
        out += "'";
        i++;
      } else {
        inString = !inString;
      }
    } else if (ch === "?" && !inString) {
      out += `$${paramIdx++}`;
    } else {
      out += ch;
    }
  }
  sql = out.trim();

  const hasTrailingSemi = sql.endsWith(";");
  if (hasTrailingSemi) sql = sql.slice(0, -1).trim();

  if (hadInsertIgnore && !/\bON\s+CONFLICT\b/i.test(sql)) {
    sql = `${sql} ON CONFLICT DO NOTHING`;
  }

  if (
    forInsertRun &&
    /^\s*INSERT\s+INTO\s+([a-zA-Z_][a-zA-Z0-9_]*)/i.test(sql) &&
    !/\bRETURNING\b/i.test(sql) &&
    !/\bDO\s+NOTHING\s*$/i.test(sql)
  ) {
    const m = sql.match(/^\s*INSERT\s+INTO\s+([a-zA-Z_][a-zA-Z0-9_]*)/i);
    if (m && TABLES_WITH_ID.has(m[1].toLowerCase())) {
      sql = `${sql} RETURNING id`;
    }
  }

  return sql;
}

function createSqliteWrapper(db: DatabaseSync): DbClient {
  return {
    driver: "sqlite",
    prepare(sql: string): PreparedStatement {
      const stmt = db.prepare(sql);
      return {
        async get<T>(...params: unknown[]): Promise<T | undefined> {
          return stmt.get(...(params as never[])) as T | undefined;
        },
        async all<T>(...params: unknown[]): Promise<T[]> {
          return stmt.all(...(params as never[])) as T[];
        },
        async run(...params: unknown[]): Promise<RunResult> {
          const res = stmt.run(...(params as never[]));
          return {
            lastInsertRowid: Number(res.lastInsertRowid ?? 0),
            changes: Number(res.changes ?? 0),
          };
        },
      };
    },
    async exec(sql: string): Promise<void> {
      db.exec(sql);
    },
  };
}

function createLibsqlWrapper(client: LibsqlClient): DbClient {
  const normalizeRow = <T>(row: Record<string, unknown> | undefined): T | undefined => {
    if (!row) return undefined;
    return { ...row } as T;
  };

  return {
    driver: "libsql",
    prepare(sql: string): PreparedStatement {
      return {
        async get<T>(...params: unknown[]): Promise<T | undefined> {
          const res = await client.execute({ sql, args: params as InValue[] });
          return normalizeRow<T>(res.rows[0] as unknown as Record<string, unknown> | undefined);
        },
        async all<T>(...params: unknown[]): Promise<T[]> {
          const res = await client.execute({ sql, args: params as InValue[] });
          return res.rows.map((r) => ({ ...(r as unknown as Record<string, unknown>) }) as T);
        },
        async run(...params: unknown[]): Promise<RunResult> {
          const res = await client.execute({ sql, args: params as InValue[] });
          return {
            lastInsertRowid: Number(res.lastInsertRowid ?? 0),
            changes: Number(res.rowsAffected ?? 0),
          };
        },
      };
    },
    async exec(sql: string): Promise<void> {
      await client.executeMultiple(sql);
    },
  };
}

function createPostgresWrapper(pool: Pool): DbClient {
  return {
    driver: "postgres",
    prepare(rawSql: string): PreparedStatement {
      return {
        async get<T>(...params: unknown[]): Promise<T | undefined> {
          const sql = adaptSqlForPostgres(rawSql, false);
          const res = await pool.query(sql, params);
          return (res.rows[0] as T | undefined) ?? undefined;
        },
        async all<T>(...params: unknown[]): Promise<T[]> {
          const sql = adaptSqlForPostgres(rawSql, false);
          const res = await pool.query(sql, params);
          return res.rows as T[];
        },
        async run(...params: unknown[]): Promise<RunResult> {
          const sql = adaptSqlForPostgres(rawSql, true);
          const res = await pool.query(sql, params);
          const insertedId =
            res.rows[0] && typeof (res.rows[0] as { id?: unknown }).id !== "undefined"
              ? Number((res.rows[0] as { id: unknown }).id)
              : 0;
          return {
            lastInsertRowid: insertedId,
            changes: Number(res.rowCount ?? 0),
          };
        },
      };
    },
    async exec(sql: string): Promise<void> {
      await pool.query(sql);
    },
  };
}

async function initSqliteSchema(db: DbClient) {
  await db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
      full_name TEXT NOT NULL,
      register_number TEXT NOT NULL,
      college_name TEXT NOT NULL,
      course TEXT NOT NULL,
      semester TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
      token_hash TEXT PRIMARY KEY,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS exercise_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      module_id INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
      score REAL NOT NULL,
      max_marks REAL NOT NULL,
      is_passed INTEGER NOT NULL,
      mistakes_json TEXT NOT NULL,
      submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, module_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessment_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      level TEXT NOT NULL,
      module_filter TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      score REAL NOT NULL,
      max_marks REAL NOT NULL,
      percentage REAL NOT NULL,
      grade TEXT NOT NULL,
      details_json TEXT NOT NULL,
      submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gst_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      trn TEXT NOT NULL,
      arn TEXT,
      sample_gstin TEXT,
      legal_name TEXT NOT NULL,
      trade_name TEXT NOT NULL,
      pan TEXT NOT NULL,
      constitution TEXT NOT NULL,
      state_code TEXT NOT NULL,
      state_name TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      principal_address TEXT NOT NULL,
      business_activity TEXT NOT NULL,
      bank_account TEXT NOT NULL,
      ifsc TEXT NOT NULL,
      aadhaar_verified INTEGER NOT NULL DEFAULT 0,
      documents_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'TRN Generated',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gst_invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      doc_type TEXT NOT NULL,
      invoice_no TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      supplier_gstin TEXT NOT NULL,
      supplier_state TEXT NOT NULL,
      supplier_address TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_gstin TEXT NOT NULL,
      customer_state TEXT NOT NULL,
      items_json TEXT NOT NULL,
      taxable_total REAL NOT NULL,
      cgst_total REAL NOT NULL,
      sgst_total REAL NOT NULL,
      igst_total REAL NOT NULL,
      grand_total REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gst_ewaybills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      ewb_no TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      supplier_gstin TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      recipient_gstin TEXT NOT NULL,
      invoice_no TEXT NOT NULL,
      goods_desc TEXT NOT NULL,
      hsn_code TEXT NOT NULL,
      goods_value REAL NOT NULL,
      transporter_name TEXT NOT NULL,
      vehicle_no TEXT NOT NULL,
      distance_km INTEGER NOT NULL,
      transport_mode TEXT NOT NULL,
      validity_days INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active (Sample)',
      amend_history_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS purchase_register (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      vendor_name TEXT NOT NULL,
      vendor_gstin TEXT NOT NULL,
      invoice_no TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      description TEXT NOT NULL,
      taxable_value REAL NOT NULL,
      gst_paid REAL NOT NULL,
      has_invoice INTEGER NOT NULL DEFAULT 1,
      goods_received INTEGER NOT NULL DEFAULT 1,
      in_gstr2b INTEGER NOT NULL DEFAULT 1,
      paid_180_days INTEGER NOT NULL DEFAULT 1,
      blocked_category TEXT NOT NULL DEFAULT 'NONE',
      eligible_itc REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      module_id INTEGER NOT NULL,
      assigned_to_user_id INTEGER,
      max_marks REAL NOT NULL DEFAULT 10,
      due_date TEXT NOT NULL,
      instructions TEXT NOT NULL,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      module_id INTEGER,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gst_ledgers (
      user_id INTEGER PRIMARY KEY,
      sample_gstin TEXT NOT NULL DEFAULT '33AABCS1429B1Z5',
      trade_name TEXT NOT NULL DEFAULT 'Sri Murugan Traders (Practice)',
      cash_igst REAL NOT NULL DEFAULT 0,
      cash_cgst REAL NOT NULL DEFAULT 10000,
      cash_sgst REAL NOT NULL DEFAULT 10000,
      credit_igst REAL NOT NULL DEFAULT 40000,
      credit_cgst REAL NOT NULL DEFAULT 15000,
      credit_sgst REAL NOT NULL DEFAULT 15000,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gst_challans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      cpin TEXT NOT NULL,
      cgst REAL NOT NULL DEFAULT 0,
      sgst REAL NOT NULL DEFAULT 0,
      igst REAL NOT NULL DEFAULT 0,
      interest REAL NOT NULL DEFAULT 0,
      late_fee REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      payment_mode TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Paid (Simulated)',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gst_returns_filed (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      return_type TEXT NOT NULL,
      fy TEXT NOT NULL,
      period TEXT NOT NULL,
      arn TEXT NOT NULL,
      taxable_value REAL NOT NULL,
      output_tax REAL NOT NULL,
      itc_claimed REAL NOT NULL,
      cash_paid REAL NOT NULL,
      payload_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Filed (Simulated)',
      filed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, return_type, fy, period),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

async function initPostgresSchema(db: DbClient) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
      full_name TEXT NOT NULL,
      register_number TEXT NOT NULL,
      college_name TEXT NOT NULL,
      course TEXT NOT NULL,
      semester TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS'),
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
      token_hash TEXT PRIMARY KEY,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS exercise_submissions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
      score DOUBLE PRECISION NOT NULL,
      max_marks DOUBLE PRECISION NOT NULL,
      is_passed INTEGER NOT NULL,
      mistakes_json TEXT NOT NULL,
      submitted_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS'),
      UNIQUE(user_id, module_id)
    );

    CREATE TABLE IF NOT EXISTS assessment_attempts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      level TEXT NOT NULL,
      module_filter TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      score DOUBLE PRECISION NOT NULL,
      max_marks DOUBLE PRECISION NOT NULL,
      percentage DOUBLE PRECISION NOT NULL,
      grade TEXT NOT NULL,
      details_json TEXT NOT NULL,
      submitted_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS gst_registrations (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      trn TEXT NOT NULL,
      arn TEXT,
      sample_gstin TEXT,
      legal_name TEXT NOT NULL,
      trade_name TEXT NOT NULL,
      pan TEXT NOT NULL,
      constitution TEXT NOT NULL,
      state_code TEXT NOT NULL,
      state_name TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      principal_address TEXT NOT NULL,
      business_activity TEXT NOT NULL,
      bank_account TEXT NOT NULL,
      ifsc TEXT NOT NULL,
      aadhaar_verified INTEGER NOT NULL DEFAULT 0,
      documents_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'TRN Generated',
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS gst_invoices (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doc_type TEXT NOT NULL,
      invoice_no TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      supplier_gstin TEXT NOT NULL,
      supplier_state TEXT NOT NULL,
      supplier_address TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_gstin TEXT NOT NULL,
      customer_state TEXT NOT NULL,
      items_json TEXT NOT NULL,
      taxable_total DOUBLE PRECISION NOT NULL,
      cgst_total DOUBLE PRECISION NOT NULL,
      sgst_total DOUBLE PRECISION NOT NULL,
      igst_total DOUBLE PRECISION NOT NULL,
      grand_total DOUBLE PRECISION NOT NULL,
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS gst_ewaybills (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      ewb_no TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      supplier_gstin TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      recipient_gstin TEXT NOT NULL,
      invoice_no TEXT NOT NULL,
      goods_desc TEXT NOT NULL,
      hsn_code TEXT NOT NULL,
      goods_value DOUBLE PRECISION NOT NULL,
      transporter_name TEXT NOT NULL,
      vehicle_no TEXT NOT NULL,
      distance_km INTEGER NOT NULL,
      transport_mode TEXT NOT NULL,
      validity_days INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active (Sample)',
      amend_history_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS purchase_register (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vendor_name TEXT NOT NULL,
      vendor_gstin TEXT NOT NULL,
      invoice_no TEXT NOT NULL,
      invoice_date TEXT NOT NULL,
      description TEXT NOT NULL,
      taxable_value DOUBLE PRECISION NOT NULL,
      gst_paid DOUBLE PRECISION NOT NULL,
      has_invoice INTEGER NOT NULL DEFAULT 1,
      goods_received INTEGER NOT NULL DEFAULT 1,
      in_gstr2b INTEGER NOT NULL DEFAULT 1,
      paid_180_days INTEGER NOT NULL DEFAULT 1,
      blocked_category TEXT NOT NULL DEFAULT 'NONE',
      eligible_itc DOUBLE PRECISION NOT NULL,
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      module_id INTEGER NOT NULL,
      assigned_to_user_id INTEGER,
      max_marks DOUBLE PRECISION NOT NULL DEFAULT 10,
      due_date TEXT NOT NULL,
      instructions TEXT NOT NULL,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id INTEGER,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS gst_ledgers (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      sample_gstin TEXT NOT NULL DEFAULT '33AABCS1429B1Z5',
      trade_name TEXT NOT NULL DEFAULT 'Sri Murugan Traders (Practice)',
      cash_igst DOUBLE PRECISION NOT NULL DEFAULT 0,
      cash_cgst DOUBLE PRECISION NOT NULL DEFAULT 10000,
      cash_sgst DOUBLE PRECISION NOT NULL DEFAULT 10000,
      credit_igst DOUBLE PRECISION NOT NULL DEFAULT 40000,
      credit_cgst DOUBLE PRECISION NOT NULL DEFAULT 15000,
      credit_sgst DOUBLE PRECISION NOT NULL DEFAULT 15000,
      updated_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS gst_challans (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      cpin TEXT NOT NULL,
      cgst DOUBLE PRECISION NOT NULL DEFAULT 0,
      sgst DOUBLE PRECISION NOT NULL DEFAULT 0,
      igst DOUBLE PRECISION NOT NULL DEFAULT 0,
      interest DOUBLE PRECISION NOT NULL DEFAULT 0,
      late_fee DOUBLE PRECISION NOT NULL DEFAULT 0,
      total_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
      payment_mode TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Paid (Simulated)',
      created_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS')
    );

    CREATE TABLE IF NOT EXISTS gst_returns_filed (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      return_type TEXT NOT NULL,
      fy TEXT NOT NULL,
      period TEXT NOT NULL,
      arn TEXT NOT NULL,
      taxable_value DOUBLE PRECISION NOT NULL,
      output_tax DOUBLE PRECISION NOT NULL,
      itc_claimed DOUBLE PRECISION NOT NULL,
      cash_paid DOUBLE PRECISION NOT NULL,
      payload_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Filed (Simulated)',
      filed_at TEXT NOT NULL DEFAULT to_char(CURRENT_TIMESTAMP, 'YYYY-MM-DD HH24:MI:SS'),
      UNIQUE(user_id, return_type, fy, period)
    );
  `);
}

async function seedIfEmpty(db: DbClient) {
  const row = (await db.prepare("SELECT COUNT(*) as cnt FROM users").get()) as
    | { cnt: number | string }
    | undefined;
  if (Number(row?.cnt ?? 0) > 0) return;

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  await insertUser.run(
    "student1",
    hashPassword("pass123"),
    "student",
    "Arjun Kumar",
    "24BCOM1042",
    "Salem Government Commerce College",
    "B.Com (Accounting & Finance)",
    "Semester 5"
  );
  await insertUser.run(
    "student2",
    hashPassword("pass123"),
    "student",
    "Priya Sharma",
    "24CAINT089",
    "National Academy of Commerce",
    "CA Intermediate",
    "Group I"
  );
  await insertUser.run(
    "teacher1",
    hashPassword("teach123"),
    "teacher",
    "Prof. R. Meenakshi, FCA",
    "FAC-GST-001",
    "Salem Government Commerce College",
    "Department of Commerce & Taxation",
    "Faculty"
  );

  const s1Row = (await db
    .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
    .get("student1")) as { id: number } | undefined;
  const s2Row = (await db
    .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
    .get("student2")) as { id: number } | undefined;
  const t1Row = (await db
    .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
    .get("teacher1")) as { id: number } | undefined;

  if (!s1Row || !s2Row || !t1Row) return;

  const student1Id = Number(s1Row.id);
  const student2Id = Number(s2Row.id);
  const teacherId = Number(t1Row.id);

  const assignCnt = (await db
    .prepare("SELECT COUNT(*) as cnt FROM assignments")
    .get()) as { cnt: number | string } | undefined;
  if (Number(assignCnt?.cnt ?? 0) === 0) {
    const insertAssignment = db.prepare(`
      INSERT INTO assignments (title, module_id, assigned_to_user_id, max_marks, due_date, instructions, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    await insertAssignment.run(
      "Intra-State CGST & SGST Practical (Sri Murugan Traders)",
      4,
      null,
      10,
      "2026-12-15",
      "Complete Module 4 practical calculation and verify Tamil Nadu intra-state invoice split.",
      teacherId
    );
    await insertAssignment.run(
      "Electronic Credit Ledger Utilisation (Rule 88A)",
      9,
      null,
      10,
      "2026-12-18",
      "Simulate statutory IGST-first credit set-off and submit Module 9 exercise.",
      teacherId
    );
    await insertAssignment.run(
      "Mock E-Way Bill Generation & Validity Verification",
      13,
      null,
      10,
      "2026-12-20",
      "Generate a sample E-Way Bill in Module 13 and solve the Rule 138 validity problem.",
      teacherId
    );
  }

  const purchaseCnt = (await db
    .prepare("SELECT COUNT(*) as cnt FROM purchase_register WHERE user_id = ?")
    .get(student1Id)) as { cnt: number | string } | undefined;
  if (Number(purchaseCnt?.cnt ?? 0) === 0) {
    const insertPurchase = db.prepare(`
      INSERT INTO purchase_register (user_id, vendor_name, vendor_gstin, invoice_no, invoice_date, description, taxable_value, gst_paid, has_invoice, goods_received, in_gstr2b, paid_180_days, blocked_category, eligible_itc)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    await insertPurchase.run(
      student1Id,
      "Apex Computers Pvt Ltd",
      "33AABCA1234D1Z5",
      "APX/26-27/104",
      "2026-11-12",
      "Office Desktops & Printers (HSN 8471)",
      200000,
      36000,
      1,
      1,
      1,
      1,
      "NONE",
      36000
    );
    await insertPurchase.run(
      student1Id,
      "Royal Motors Showroom",
      "33AABCR9988F1Z2",
      "RM/26-27/088",
      "2026-11-15",
      "5-Seater Passenger Car for Director",
      800000,
      224000,
      1,
      1,
      1,
      1,
      "MOTOR_VEHICLE",
      0
    );
  }

  const logCnt = (await db
    .prepare("SELECT COUNT(*) as cnt FROM activity_logs WHERE user_id = ?")
    .get(student1Id)) as { cnt: number | string } | undefined;
  if (Number(logCnt?.cnt ?? 0) === 0) {
    const insertLog = db.prepare(`
      INSERT INTO activity_logs (user_id, module_id, action, details)
      VALUES (?, ?, ?, ?)
    `);
    await insertLog.run(
      student1Id,
      7,
      "Purchase Register Seeded",
      "2 sample inward supply entries loaded for ITC practice."
    );
    await insertLog.run(
      student2Id,
      1,
      "Account Activated",
      "Student profile initialized for CA Intermediate practice."
    );
  }
}

async function ensureAdminAccount(db: DbClient) {
  if (db.driver === "sqlite") {
    const tbl = (await db
      .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'")
      .get()) as { sql: string } | undefined;

    if (tbl && tbl.sql && !tbl.sql.includes("'admin'")) {
      await db.exec(`
        PRAGMA foreign_keys = OFF;
        BEGIN TRANSACTION;
        CREATE TABLE users_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('student', 'teacher', 'admin')),
          full_name TEXT NOT NULL,
          register_number TEXT NOT NULL,
          college_name TEXT NOT NULL,
          course TEXT NOT NULL,
          semester TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        INSERT INTO users_new (id, username, password_hash, role, full_name, register_number, college_name, course, semester, created_at)
        SELECT id, username, password_hash, role, full_name, register_number, college_name, course, semester, created_at FROM users;
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
        COMMIT;
        PRAGMA foreign_keys = ON;
      `);
    }
  }

  const adminRow = (await db
    .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
    .get("Shadow")) as { id: number } | undefined;

  if (!adminRow) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
         VALUES (?, ?, 'admin', ?, ?, ?, ?, ?)`
      )
      .run(
        "Shadow",
        hashPassword("Shadow221104"),
        "Portal Administrator",
        "ADMIN-001",
        "GST Simulation Portal",
        "Portal Administration",
        "Admin"
      );
  }
}

async function initDbClient(): Promise<DbClient> {
  const pgUrl = getPostgresUrl();
  if (pgUrl) {
    const isLocal = /localhost|127\.0\.0\.1/i.test(pgUrl);
    const pool = new Pool({
      connectionString: pgUrl,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
    });
    const db = createPostgresWrapper(pool);
    await initPostgresSchema(db);
    await seedIfEmpty(db);
    await ensureAdminAccount(db);
    return db;
  }

  const libsqlCfg = getLibsqlConfig();
  if (libsqlCfg) {
    const client = createClient({
      url: libsqlCfg.url,
      authToken: libsqlCfg.authToken,
    });
    const db = createLibsqlWrapper(client);
    await initSqliteSchema(db);
    await seedIfEmpty(db);
    await ensureAdminAccount(db);
    return db;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const rawDb = new DatabaseSync(DB_PATH);
  const db = createSqliteWrapper(rawDb);
  await initSqliteSchema(db);
  await seedIfEmpty(db);
  await ensureAdminAccount(db);
  return db;
}

export async function getDb(): Promise<DbClient> {
  if (!global.__gstSimDbPromise) {
    global.__gstSimDbPromise = initDbClient().catch((err) => {
      global.__gstSimDbPromise = undefined;
      throw err;
    });
  }
  return global.__gstSimDbPromise;
}
