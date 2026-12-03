import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb, hashPassword } from "@/lib/db";
import { MODULE_EXERCISES } from "@/lib/gst-data";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    return NextResponse.json({ error: "Teacher or Admin access required." }, { status: 403 });
  }

  const db = await getDb();
  const students = await db
    .prepare(
      `SELECT id, username, full_name, register_number, college_name, course, semester, created_at
       FROM users WHERE role = 'student' ORDER BY id ASC`
    )
    .all<{
      id: number;
      username: string;
      full_name: string;
      register_number: string;
      college_name: string;
      course: string;
      semester: string;
      created_at: string;
    }>();

  const submissions = await db
    .prepare(
      `SELECT es.id, es.user_id, es.module_id, es.score, es.max_marks, es.is_passed, es.mistakes_json, es.submitted_at,
              u.full_name, u.register_number
       FROM exercise_submissions es
       JOIN users u ON u.id = es.user_id
       ORDER BY es.submitted_at DESC`
    )
    .all<{
      id: number;
      user_id: number;
      module_id: number;
      score: number;
      max_marks: number;
      is_passed: number;
      mistakes_json: string;
      submitted_at: string;
      full_name: string;
      register_number: string;
    }>();

  const assessments = await db
    .prepare(
      `SELECT aa.*, u.full_name, u.register_number
       FROM assessment_attempts aa
       JOIN users u ON u.id = aa.user_id
       ORDER BY aa.submitted_at DESC`
    )
    .all();

  const assignments = await db
    .prepare(
      `SELECT a.*, u.full_name as assigned_student_name
       FROM assignments a
       LEFT JOIN users u ON u.id = a.assigned_to_user_id
       ORDER BY a.id DESC`
    )
    .all();

  const totalPossibleMarks = MODULE_EXERCISES.reduce((acc, e) => acc + e.maxMarks, 0);

  const colleagueTeachers = await db
    .prepare(
      `SELECT id, username, full_name, register_number, college_name, course, semester, created_at
       FROM users
       WHERE role = 'teacher' AND LOWER(TRIM(college_name)) = LOWER(TRIM(?))
       ORDER BY id DESC`
    )
    .all(user.college_name);

  const studentSummaries = students.map((st) => {
    const subs = submissions.filter((s) => Number(s.user_id) === Number(st.id));
    const earned = subs.reduce((acc, s) => acc + Number(s.score), 0);
    const completedMax = subs.reduce((acc, s) => acc + Number(s.max_marks), 0);
    const avgPercent = completedMax > 0 ? Math.round((earned / completedMax) * 1000) / 10 : 0;
    return {
      ...st,
      id: Number(st.id),
      completedCount: subs.length,
      totalExercises: MODULE_EXERCISES.length,
      earnedMarks: earned,
      totalPossibleMarks,
      averageAccuracy: avgPercent,
    };
  });

  return NextResponse.json({
    students: studentSummaries,
    colleagueTeachers,
    submissions: submissions.map((s) => ({
      ...s,
      mistakes: JSON.parse(s.mistakes_json || "[]"),
    })),
    assessments,
    assignments,
  });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user || (user.role !== "teacher" && user.role !== "admin")) {
    return NextResponse.json({ error: "Teacher or Admin access required." }, { status: 403 });
  }

  try {
    const b = await req.json();
    const action = String(b.action || "");
    const db = await getDb();

    if (action === "ADD_STUDENT") {
      const username = String(b.username || "").trim();
      const password = String(b.password || "pass123");
      const fullName = String(b.full_name || "").trim();
      const registerNumber = String(b.register_number || "").trim();
      const collegeName = String(b.college_name || user.college_name).trim();
      const course = String(b.course || "B.Com").trim();
      const semester = String(b.semester || "Semester 5").trim();

      if (!username || !fullName || !registerNumber) {
        return NextResponse.json({ error: "Name, register number, and username are required." }, { status: 400 });
      }
      const exists = await db
        .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
        .get(username);
      if (exists) {
        return NextResponse.json({ error: "Username already exists." }, { status: 409 });
      }

      await db
        .prepare(
          `INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
           VALUES (?, ?, 'student', ?, ?, ?, ?, ?)`
        )
        .run(username, hashPassword(password), fullName, registerNumber, collegeName, course, semester);

      await logActivity(user.id, null, "Teacher Added Student", `${fullName} (${registerNumber})`);
      return NextResponse.json({ ok: true, message: `Student ${fullName} added successfully.` }, { status: 201 });
    }

    if (action === "ADD_COLLEAGUE_TEACHER") {
      const username = String(b.username || "").trim();
      const password = String(b.password || "");
      const fullName = String(b.full_name || "").trim();
      const facultyId = String(b.register_number || "").trim();
      const requestedCollege = String(b.college_name || user.college_name).trim();
      const department = String(b.course || user.course || "Department of Commerce & Taxation").trim();
      const designation = String(b.semester || "Faculty").trim();

      if (!fullName || !facultyId || !username || password.length < 4) {
        return NextResponse.json(
          { error: "Teacher name, Faculty ID, username, and password (min 4 chars) are required." },
          { status: 400 }
        );
      }

      if (requestedCollege.toLowerCase() !== user.college_name.trim().toLowerCase()) {
        return NextResponse.json(
          {
            error: `Same-college restriction: you can only add teachers belonging to "${user.college_name}".`,
          },
          { status: 403 }
        );
      }

      const exists = await db
        .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
        .get(username);
      if (exists) {
        return NextResponse.json({ error: "Username already exists." }, { status: 409 });
      }

      await db
        .prepare(
          `INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
           VALUES (?, ?, 'teacher', ?, ?, ?, ?, ?)`
        )
        .run(
          username,
          hashPassword(password),
          fullName,
          facultyId,
          user.college_name,
          department,
          designation
        );

      await logActivity(
        user.id,
        null,
        "Teacher Added Same-College Faculty",
        `${fullName} (${facultyId}) at ${user.college_name}`
      );
      return NextResponse.json(
        {
          ok: true,
          message: `Teacher ${fullName} (@${username}) added to ${user.college_name}.`,
        },
        { status: 201 }
      );
    }

    if (action === "CREATE_ASSIGNMENT") {
      const title = String(b.title || "").trim();
      const moduleId = Number(b.module_id || 1);
      const assignedToUserId = b.assigned_to_user_id ? Number(b.assigned_to_user_id) : null;
      const maxMarks = Number(b.max_marks || 10);
      const dueDate = String(b.due_date || "2026-12-31");
      const instructions = String(b.instructions || "Complete the module simulation and practical exercise.");

      if (!title) {
        return NextResponse.json({ error: "Assignment title is required." }, { status: 400 });
      }

      await db
        .prepare(
          `INSERT INTO assignments (title, module_id, assigned_to_user_id, max_marks, due_date, instructions, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(title, moduleId, assignedToUserId, maxMarks, dueDate, instructions, user.id);

      await logActivity(user.id, moduleId, "Assignment Created", `${title} (Module ${moduleId})`);
      return NextResponse.json({ ok: true, message: "Assignment created and published." }, { status: 201 });
    }

    if (action === "RESET_EXERCISES") {
      const targetUserId = b.user_id ? Number(b.user_id) : null;
      const moduleId = b.module_id ? Number(b.module_id) : null;

      if (targetUserId && moduleId) {
        await db
          .prepare("DELETE FROM exercise_submissions WHERE user_id = ? AND module_id = ?")
          .run(targetUserId, moduleId);
      } else if (targetUserId) {
        await db.prepare("DELETE FROM exercise_submissions WHERE user_id = ?").run(targetUserId);
      } else {
        await db.prepare("DELETE FROM exercise_submissions").run();
      }
      await logActivity(user.id, moduleId, "Exercises Reset", targetUserId ? `Student #${targetUserId}` : "All students");
      return NextResponse.json({ ok: true, message: "Practice exercise records reset successfully." });
    }

    return NextResponse.json({ error: "Unsupported teacher action." }, { status: 400 });
  } catch (err) {
    console.error("Teacher API error:", err);
    return NextResponse.json({ error: "Teacher operation failed." }, { status: 500 });
  }
}
