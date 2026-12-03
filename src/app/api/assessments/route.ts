import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ASSESSMENT_BANK, evaluateAssessmentAnswer } from "@/lib/assessment-bank";
import { getGrade } from "@/lib/gst-engine";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const attempts = await db
    .prepare(
      `SELECT id, level, module_filter, total_questions, score, max_marks, percentage, grade, details_json, submitted_at
       FROM assessment_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 20`
    )
    .all<{
      id: number;
      level: string;
      module_filter: string;
      total_questions: number;
      score: number;
      max_marks: number;
      percentage: number;
      grade: string;
      details_json: string;
      submitted_at: string;
    }>(user.id);

  return NextResponse.json({
    attempts: attempts.map((a) => ({
      ...a,
      details: JSON.parse(a.details_json),
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const level = String(body.level || "Mixed");
    const moduleFilter = String(body.moduleFilter || "All Modules");
    const questionIds = (body.questionIds || []) as string[];
    const answers = (body.answers || {}) as Record<string, string>;

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return NextResponse.json({ error: "No questions provided." }, { status: 400 });
    }

    let totalScore = 0;
    let maxMarks = 0;
    const details = questionIds.map((qid) => {
      const q = ASSESSMENT_BANK.find((item) => item.id === qid);
      if (!q) {
        return null;
      }
      const studentAnswer = answers[qid] ?? "";
      const isCorrect = evaluateAssessmentAnswer(q, studentAnswer);
      const awarded = isCorrect ? q.marks : 0;
      totalScore += awarded;
      maxMarks += q.marks;
      return {
        id: q.id,
        moduleId: q.moduleId,
        type: q.type,
        prompt: q.prompt,
        studentAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        awarded,
        marks: q.marks,
        explanation: q.explanation,
      };
    }).filter(Boolean);

    const percentage = maxMarks > 0 ? Math.round((totalScore / maxMarks) * 1000) / 10 : 0;
    const grade = getGrade(percentage).label;

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO assessment_attempts (user_id, level, module_filter, total_questions, score, max_marks, percentage, grade, details_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        level,
        moduleFilter,
        details.length,
        totalScore,
        maxMarks,
        percentage,
        grade,
        JSON.stringify(details)
      );

    await logActivity(
      user.id,
      null,
      `Assessment Completed (${level})`,
      `Scored ${totalScore}/${maxMarks} (${percentage}% - ${grade})`
    );

    return NextResponse.json({
      attempt: {
        id: Number(res.lastInsertRowid),
        level,
        moduleFilter,
        totalQuestions: details.length,
        score: totalScore,
        maxMarks,
        percentage,
        grade,
        details,
      },
    });
  } catch (err) {
    console.error("Assessment submit error:", err);
    return NextResponse.json({ error: "Failed to evaluate assessment." }, { status: 500 });
  }
}
