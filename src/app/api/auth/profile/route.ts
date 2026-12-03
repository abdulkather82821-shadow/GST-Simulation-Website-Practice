import { NextRequest, NextResponse } from "next/server";
import {
  createSessionForUser,
  getRequestUser,
  logActivity,
  SESSION_COOKIE_NAME,
  SessionUser,
} from "@/lib/auth";
import { getDb, hashPassword } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT id, username, role, full_name, register_number, college_name, course, semester, created_at
       FROM users WHERE id = ?`
    )
    .get(user.id);

  return NextResponse.json({ profile: row });
}

export async function PATCH(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const fullName = String(body.full_name || "").trim();
    const registerNumber = String(body.register_number || "").trim();
    const collegeName = String(body.college_name || "").trim();
    const course = String(body.course || "").trim();
    const semester = String(body.semester || "").trim();
    const currentPassword = String(body.current_password || "");
    const newPassword = String(body.new_password || "");

    if (!fullName || !registerNumber || !collegeName || !course || !semester) {
      return NextResponse.json(
        { error: "All profile fields (Name, ID/Register No, College, Course/Dept, Semester/Role Title) are required." },
        { status: 400 }
      );
    }

    const db = await getDb();

    if (newPassword) {
      if (newPassword.length < 4) {
        return NextResponse.json(
          { error: "New password must be at least 4 characters." },
          { status: 400 }
        );
      }
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to set a new password." },
          { status: 400 }
        );
      }

      const existing = await db
        .prepare("SELECT password_hash FROM users WHERE id = ?")
        .get<{ password_hash: string }>(user.id);

      if (!existing || existing.password_hash !== hashPassword(currentPassword)) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 401 }
        );
      }

      await db
        .prepare(
          `UPDATE users
           SET full_name = ?, register_number = ?, college_name = ?, course = ?, semester = ?, password_hash = ?
           WHERE id = ?`
        )
        .run(
          fullName,
          registerNumber,
          collegeName,
          course,
          semester,
          hashPassword(newPassword),
          user.id
        );

      await logActivity(user.id, null, "Profile & Password Updated", `${user.role} updated profile and password`);
    } else {
      await db
        .prepare(
          `UPDATE users
           SET full_name = ?, register_number = ?, college_name = ?, course = ?, semester = ?
           WHERE id = ?`
        )
        .run(fullName, registerNumber, collegeName, course, semester, user.id);

      await logActivity(user.id, null, "Profile Updated", `${user.role} updated profile details`);
    }

    const updated = (await db
      .prepare(
        `SELECT id, username, role, full_name, register_number, college_name, course, semester, created_at
         FROM users WHERE id = ?`
      )
      .get(user.id)) as unknown as SessionUser & { created_at: string };

    const refreshedToken = createSessionForUser(
      {
        id: Number(updated.id),
        username: updated.username,
        role: updated.role,
        full_name: updated.full_name,
        register_number: updated.register_number,
        college_name: updated.college_name,
        course: updated.course,
        semester: updated.semester,
      },
      { synced: true }
    );

    const res = NextResponse.json({
      ok: true,
      profile: updated,
      token: refreshedToken,
      message: newPassword
        ? "Profile settings and password updated successfully."
        : "Profile settings saved successfully.",
    });
    res.cookies.set(SESSION_COOKIE_NAME, refreshedToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
