import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "gst-sim-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "gst_sim.db");

declare global {
  var __gstSimDb: DatabaseSync | undefined;
}

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(`gst_sim_salt_2026:${password}`).digest("hex");
}

function initSchema(db: DatabaseSync) {
  db.exec(`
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

function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as { cnt: number };
  if (row.cnt > 0) return;

  const insertUser = db.prepare(`
    INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const s1 = insertUser.run(
    "student1",
    hashPassword("pass123"),
    "student",
    "Arjun Kumar",
    "24BCOM1042",
    "Salem Government Commerce College",
    "B.Com (Accounting & Finance)",
    "Semester 5"
  );
  const s2 = insertUser.run(
    "student2",
    hashPassword("pass123"),
    "student",
    "Priya Sharma",
    "24CAINT089",
    "National Academy of Commerce",
    "CA Intermediate",
    "Group I"
  );
  const t1 = insertUser.run(
    "teacher1",
    hashPassword("teach123"),
    "teacher",
    "Prof. R. Meenakshi, FCA",
    "FAC-GST-001",
    "Salem Government Commerce College",
    "Department of Commerce & Taxation",
    "Faculty"
  );

  const student1Id = Number(s1.lastInsertRowid);
  const student2Id = Number(s2.lastInsertRowid);
  const teacherId = Number(t1.lastInsertRowid);

  // Seed initial assignments
  const insertAssignment = db.prepare(`
    INSERT INTO assignments (title, module_id, assigned_to_user_id, max_marks, due_date, instructions, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertAssignment.run(
    "Intra-State CGST & SGST Practical (Sri Murugan Traders)",
    4,
    null,
    10,
    "2026-12-15",
    "Complete Module 4 practical calculation and verify Tamil Nadu intra-state invoice split.",
    teacherId
  );
  insertAssignment.run(
    "Electronic Credit Ledger Utilisation (Rule 88A)",
    9,
    null,
    10,
    "2026-12-18",
    "Simulate statutory IGST-first credit set-off and submit Module 9 exercise.",
    teacherId
  );
  insertAssignment.run(
    "Mock E-Way Bill Generation & Validity Verification",
    13,
    null,
    10,
    "2026-12-20",
    "Generate a sample E-Way Bill in Module 13 and solve the Rule 138 validity problem.",
    teacherId
  );

  // Seed sample purchase register for student1
  const insertPurchase = db.prepare(`
    INSERT INTO purchase_register (user_id, vendor_name, vendor_gstin, invoice_no, invoice_date, description, taxable_value, gst_paid, has_invoice, goods_received, in_gstr2b, paid_180_days, blocked_category, eligible_itc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPurchase.run(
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
  insertPurchase.run(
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

  // Seed sample activity log
  const insertLog = db.prepare(`
    INSERT INTO activity_logs (user_id, module_id, action, details)
    VALUES (?, ?, ?, ?)
  `);
  insertLog.run(student1Id, 7, "Purchase Register Seeded", "2 sample inward supply entries loaded for ITC practice.");
  insertLog.run(student2Id, 1, "Account Activated", "Student profile initialized for CA Intermediate practice.");
}

function ensureAdminAccount(db: DatabaseSync) {
  const tbl = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'")
    .get() as { sql: string } | undefined;

  if (tbl && tbl.sql && !tbl.sql.includes("'admin'")) {
    db.exec(`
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

  const adminRow = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get("Shadow") as { id: number } | undefined;

  if (!adminRow) {
    db.prepare(
      `INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
       VALUES (?, ?, 'admin', ?, ?, ?, ?, ?)`
    ).run(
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

export function getDb(): DatabaseSync {
  if (!global.__gstSimDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    initSchema(db);
    seedIfEmpty(db);
    ensureAdminAccount(db);
    global.__gstSimDb = db;
  }
  return global.__gstSimDb;
}
