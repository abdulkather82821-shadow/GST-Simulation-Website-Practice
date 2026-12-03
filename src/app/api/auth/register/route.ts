import { NextRequest, NextResponse } from "next/server";
import { getDb, hashPassword } from "@/lib/db";
import { createSession, logActivity, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.full_name || "").trim();
    const registerNumber = String(body.register_number || "").trim();
    const collegeName = String(body.college_name || "").trim();
    const course = String(body.course || "").trim();
    const semester = String(body.semester || "").trim();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (
      !fullName ||
      !registerNumber ||
      !collegeName ||
      !course ||
      !semester ||
      !username ||
      password.length < 4
    ) {
      return NextResponse.json(
        { error: "All student fields are required and password must be at least 4 characters." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existing = await db
      .prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?)")
      .get(username);

    if (existing) {
      return NextResponse.json(
        { error: "Username is already taken. Please choose another." },
        { status: 409 }
      );
    }

    const result = await db
      .prepare(
        `INSERT INTO users (username, password_hash, role, full_name, register_number, college_name, course, semester)
         VALUES (?, ?, 'student', ?, ?, ?, ?, ?)`
      )
      .run(
        username,
        hashPassword(password),
        fullName,
        registerNumber,
        collegeName,
        course,
        semester
      );

    const userId = Number(result.lastInsertRowid);
    const token = await createSession(userId);
    await logActivity(userId, null, "Student Registered", `New student account created (${course})`);

    const safeUser = {
      id: userId,
      username,
      role: "student" as const,
      full_name: fullName,
      register_number: registerNumber,
      college_name: collegeName,
      course,
      semester,
    };

    const res = NextResponse.json({ user: safeUser, token }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
