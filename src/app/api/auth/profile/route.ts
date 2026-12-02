import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb, hashPassword } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, username, role, full_name, register_number, college_name, course, semester, created_at
       FROM users WHERE id = ?`
    )
    .get(user.id);

  return NextResponse.json({ profile: row });
}

export async function PATCH(req: NextRequest) {
  const user = getRequestUser(req);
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

    const db = getDb();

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

      const existing = db
        .prepare("SELECT password_hash FROM users WHERE id = ?")
        .get(user.id) as { password_hash: string } | undefined;

      if (!existing || existing.password_hash !== hashPassword(currentPassword)) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 401 }
        );
      }

      db.prepare(
        `UPDATE users
         SET full_name = ?, register_number = ?, college_name = ?, course = ?, semester = ?, password_hash = ?
         WHERE id = ?`
      ).run(
        fullName,
        registerNumber,
        collegeName,
        course,
        semester,
        hashPassword(newPassword),
        user.id
      );

      logActivity(user.id, null, "Profile & Password Updated", `${user.role} updated profile and password`);
    } else {
      db.prepare(
        `UPDATE users
         SET full_name = ?, register_number = ?, college_name = ?, course = ?, semester = ?
         WHERE id = ?`
      ).run(fullName, registerNumber, collegeName, course, semester, user.id);

      logActivity(user.id, null, "Profile Updated", `${user.role} updated profile details`);
    }

    const updated = db
      .prepare(
        `SELECT id, username, role, full_name, register_number, college_name, course, semester, created_at
         FROM users WHERE id = ?`
      )
      .get(user.id);

    return NextResponse.json({
      ok: true,
      profile: updated,
      message: newPassword
        ? "Profile settings and password updated successfully."
        : "Profile settings saved successfully.",
    });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
