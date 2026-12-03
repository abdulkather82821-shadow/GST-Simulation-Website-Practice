import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb, hashPassword } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const db = await getDb();
  const teachers = await db
    .prepare(
      `SELECT id, username, full_name, register_number, college_name, course, semester, created_at
       FROM users
       WHERE role = 'teacher'
       ORDER BY id DESC`
    )
    .all();

  const stats = await db
    .prepare(
      `SELECT
         SUM(CASE WHEN role = 'teacher' THEN 1 ELSE 0 END) as teacher_count,
         SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as student_count
       FROM users`
    )
    .get<{ teacher_count: number | string; student_count: number | string }>();

  return NextResponse.json({
    teachers,
    stats: {
      teacherCount: Number(stats?.teacher_count || 0),
      studentCount: Number(stats?.student_count || 0),
    },
  });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const action = String(body.action || "");
    const db = await getDb();

    if (action === "ADD_TEACHER") {
      const fullName = String(body.full_name || "").trim();
      const facultyId = String(body.register_number || "").trim();
      const collegeName = String(body.college_name || "GST Simulation Portal").trim();
      const department = String(body.course || "Department of Commerce & Taxation").trim();
      const designation = String(body.semester || "Faculty").trim();
      const username = String(body.username || "").trim();
      const password = String(body.password || "");

      if (!fullName || !facultyId || !username || password.length < 4) {
        return NextResponse.json(
          { error: "Teacher name, Faculty ID, username, and password (min 4 chars) are required." },
          { status: 400 }
        );
      }

      const existing = await db
        .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
        .get(username);
      if (existing) {
        return NextResponse.json({ error: "Username already exists." }, { status: 409 });
      }

      const result = await db
        .prepare(
          `INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
           VALUES (?, ?, 'teacher', ?, ?, ?, ?, ?)`
        )
        .run(
          username,
          hashPassword(password),
          fullName,
          facultyId,
          collegeName,
          department,
          designation
        );

      await logActivity(
        user.id,
        null,
        "Admin Added Teacher",
        `${fullName} (${facultyId}) — username: ${username}`
      );

      return NextResponse.json(
        {
          ok: true,
          teacherId: Number(result.lastInsertRowid),
          message: `Teacher account for ${fullName} (@${username}) created successfully.`,
        },
        { status: 201 }
      );
    }

    if (action === "RESET_TEACHER_PASSWORD") {
      const teacherId = Number(body.teacher_id || 0);
      const newPassword = String(body.password || "");
      if (!teacherId || newPassword.length < 4) {
        return NextResponse.json(
          { error: "Valid teacher ID and password (min 4 chars) are required." },
          { status: 400 }
        );
      }

      const target = await db
        .prepare("SELECT id, full_name, username FROM users WHERE id = ? AND role = 'teacher'")
        .get<{ id: number; full_name: string; username: string }>(teacherId);

      if (!target) {
        return NextResponse.json({ error: "Teacher account not found." }, { status: 404 });
      }

      await db
        .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
        .run(hashPassword(newPassword), teacherId);

      await logActivity(user.id, null, "Admin Reset Teacher Password", `${target.full_name} (@${target.username})`);
      return NextResponse.json({
        ok: true,
        message: `Password updated for ${target.full_name} (@${target.username}).`,
      });
    }

    if (action === "DELETE_TEACHER") {
      const teacherId = Number(body.teacher_id || 0);
      if (!teacherId) {
        return NextResponse.json({ error: "Teacher ID is required." }, { status: 400 });
      }

      const target = await db
        .prepare("SELECT id, full_name, username FROM users WHERE id = ? AND role = 'teacher'")
        .get<{ id: number; full_name: string; username: string }>(teacherId);

      if (!target) {
        return NextResponse.json({ error: "Teacher account not found." }, { status: 404 });
      }

      await db.prepare("DELETE FROM users WHERE id = ? AND role = 'teacher'").run(teacherId);
      await logActivity(user.id, null, "Admin Removed Teacher", `${target.full_name} (@${target.username})`);
      return NextResponse.json({
        ok: true,
        message: `Teacher ${target.full_name} (@${target.username}) removed.`,
      });
    }

    return NextResponse.json({ error: "Unsupported admin action." }, { status: 400 });
  } catch (err) {
    console.error("Admin API error:", err);
    return NextResponse.json({ error: "Admin operation failed." }, { status: 500 });
  }
}
