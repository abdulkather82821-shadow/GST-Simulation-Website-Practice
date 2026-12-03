import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { MODULE_EXERCISES } from "@/lib/gst-data";
import { getGrade } from "@/lib/gst-engine";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();

  const submissions = await db
    .prepare(
      `SELECT module_id, score, max_marks, is_passed, answers_json, mistakes_json, submitted_at
       FROM exercise_submissions WHERE user_id = ? ORDER BY module_id ASC`
    )
    .all<{
      module_id: number;
      score: number;
      max_marks: number;
      is_passed: number;
      answers_json: string;
      mistakes_json: string;
      submitted_at: string;
    }>(user.id);

  const assessments = await db
    .prepare(
      `SELECT id, level, module_filter, total_questions, score, max_marks, percentage, grade, submitted_at
       FROM assessment_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 15`
    )
    .all(user.id);

  const activities = await db
    .prepare(
      `SELECT id, module_id, action, details, created_at
       FROM activity_logs WHERE user_id = ? ORDER BY id DESC LIMIT 15`
    )
    .all(user.id);

  const assignments = await db
    .prepare(
      `SELECT id, title, module_id, max_marks, due_date, instructions, created_at
       FROM assignments
       WHERE assigned_to_user_id IS NULL OR assigned_to_user_id = ?
       ORDER BY id DESC`
    )
    .all(user.id);

  const totalExercises = MODULE_EXERCISES.length;
  const completedExercises = submissions.length;
  const pendingExercises = totalExercises - completedExercises;

  const earnedMarks = submissions.reduce((acc, s) => acc + Number(s.score), 0);
  const possibleMaxMarks = MODULE_EXERCISES.reduce((acc, e) => acc + e.maxMarks, 0);
  const completedMaxMarks = submissions.reduce((acc, s) => acc + Number(s.max_marks), 0);

  const overallPercent =
    completedMaxMarks > 0
      ? Math.round((earnedMarks / possibleMaxMarks) * 1000) / 10
      : 0;
  const attemptedAccuracy =
    completedMaxMarks > 0
      ? Math.round((earnedMarks / completedMaxMarks) * 1000) / 10
      : 0;

  const gradeInfo = getGrade(completedExercises > 0 ? attemptedAccuracy : 0);

  const regRow = await db
    .prepare("SELECT COUNT(*) as cnt FROM gst_registrations WHERE user_id = ?")
    .get<{ cnt: number | string }>(user.id);
  const invRow = await db
    .prepare("SELECT COUNT(*) as cnt FROM gst_invoices WHERE user_id = ?")
    .get<{ cnt: number | string }>(user.id);
  const ewbRow = await db
    .prepare("SELECT COUNT(*) as cnt FROM gst_ewaybills WHERE user_id = ?")
    .get<{ cnt: number | string }>(user.id);

  return NextResponse.json({
    stats: {
      totalExercises,
      completedExercises,
      pendingExercises,
      earnedMarks,
      possibleMaxMarks,
      completedMaxMarks,
      overallPercent,
      attemptedAccuracy,
      grade: gradeInfo.label,
      registrationsCount: Number(regRow?.cnt ?? 0),
      invoicesCount: Number(invRow?.cnt ?? 0),
      ewaybillsCount: Number(ewbRow?.cnt ?? 0),
    },
    submissions: submissions.map((s) => ({
      ...s,
      answers: JSON.parse(s.answers_json),
      mistakes: JSON.parse(s.mistakes_json),
    })),
    assessments,
    activities,
    assignments,
  });
}
