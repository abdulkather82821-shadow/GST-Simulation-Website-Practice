import { NextRequest, NextResponse } from "next/server";
import { getDb, hashPassword } from "@/lib/db";
import { createSession, logActivity, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const user = await db
      .prepare(
        `SELECT id, username, password_hash, role, full_name, register_number, college_name, course, semester
         FROM users WHERE LOWER(username) = LOWER(?)`
      )
      .get<{
        id: number;
        username: string;
        password_hash: string;
        role: "student" | "teacher" | "admin";
        full_name: string;
        register_number: string;
        college_name: string;
        course: string;
        semester: string;
      }>(username);

    if (!user || user.password_hash !== hashPassword(password)) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const userId = Number(user.id);
    const token = await createSession(userId);
    await logActivity(
      userId,
      null,
      "Portal Login",
      `${user.role} signed in as ${user.username}`
    );

    const safeUser = {
      id: userId,
      username: user.username,
      role: user.role,
      full_name: user.full_name,
      register_number: user.register_number,
      college_name: user.college_name,
      course: user.course,
      semester: user.semester,
    };

    const res = NextResponse.json({ user: safeUser, token });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
