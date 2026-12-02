import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { MODULE_EXERCISES } from "@/lib/gst-data";

export interface MistakeItem {
  fieldKey: string;
  fieldLabel: string;
  studentValue: string;
  expectedValue: string;
  hint: string;
}

export async function GET(req: NextRequest) {
  const user = getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();
  const moduleIdParam = req.nextUrl.searchParams.get("moduleId");

  if (moduleIdParam) {
    const modId = Number(moduleIdParam);
    const sub = db
      .prepare(
        "SELECT module_id, answers_json, score, max_marks, is_passed, mistakes_json, submitted_at FROM exercise_submissions WHERE user_id = ? AND module_id = ?"
      )
      .get(user.id, modId) as
      | {
          module_id: number;
          answers_json: string;
          score: number;
          max_marks: number;
          is_passed: number;
          mistakes_json: string;
          submitted_at: string;
        }
      | undefined;

    if (!sub) {
      return NextResponse.json({ submission: null });
    }
    const ex = MODULE_EXERCISES.find((e) => e.moduleId === modId);
    return NextResponse.json({
      submission: {
        moduleId: sub.module_id,
        answers: JSON.parse(sub.answers_json),
        score: sub.score,
        maxMarks: sub.max_marks,
        isPassed: Boolean(sub.is_passed),
        mistakes: JSON.parse(sub.mistakes_json),
        submittedAt: sub.submitted_at,
        expectedAnswers: ex?.expectedAnswers ?? {},
        explanation: ex?.explanation ?? [],
      },
    });
  }

  const rows = db
    .prepare(
      "SELECT module_id, score, max_marks, is_passed, submitted_at FROM exercise_submissions WHERE user_id = ? ORDER BY module_id ASC"
    )
    .all(user.id);
  return NextResponse.json({ submissions: rows });
}

export async function POST(req: NextRequest) {
  const user = getRequestUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const moduleId = Number(body.moduleId);
    const answers = (body.answers || {}) as Record<string, string | number>;

    const ex = MODULE_EXERCISES.find((e) => e.moduleId === moduleId);
    if (!ex) {
      return NextResponse.json({ error: "Exercise not found." }, { status: 404 });
    }

    // Validate that all required fields have a non-empty response
    for (const f of ex.fields) {
      const val = answers[f.key];
      if (val === undefined || val === null || String(val).trim() === "") {
        return NextResponse.json(
          { error: `Please enter your answer for "${f.label}" before submitting.` },
          { status: 400 }
        );
      }
    }

    const mistakes: MistakeItem[] = [];
    let correctCount = 0;
    const totalFields = ex.fields.length;

    for (const f of ex.fields) {
      const expected = ex.expectedAnswers[f.key];
      const rawStudent = answers[f.key];

      let isCorrect = false;
      if (typeof expected === "number") {
        const cleaned = Number(String(rawStudent).replace(/[₹,\s%]/g, ""));
        const tolerance = f.key.includes("Weight") ? 0.15 : 1; // allow ₹1 rounding or 0.15% weight tolerance
        isCorrect = Number.isFinite(cleaned) && Math.abs(cleaned - expected) <= tolerance;
      } else {
        isCorrect = String(rawStudent).trim().toUpperCase() === String(expected).trim().toUpperCase();
      }

      if (isCorrect) {
        correctCount++;
      } else {
        mistakes.push({
          fieldKey: f.key,
          fieldLabel: ex.fieldLabels[f.key] || f.label,
          studentValue: String(rawStudent),
          expectedValue: String(expected),
          hint: ex.mistakeHints[f.key] || "Review the statutory provision for this field.",
        });
      }
    }

    const score = Math.round(((correctCount / totalFields) * ex.maxMarks) * 10) / 10;
    const isPassed = correctCount === totalFields || score >= ex.maxMarks * 0.6;

    const db = getDb();
    db.prepare(
      `INSERT INTO exercise_submissions (user_id, module_id, answers_json, score, max_marks, is_passed, mistakes_json, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, module_id) DO UPDATE SET
         answers_json = excluded.answers_json,
         score = excluded.score,
         max_marks = excluded.max_marks,
         is_passed = excluded.is_passed,
         mistakes_json = excluded.mistakes_json,
         submitted_at = datetime('now')`
    ).run(
      user.id,
      moduleId,
      JSON.stringify(answers),
      score,
      ex.maxMarks,
      isPassed ? 1 : 0,
      JSON.stringify(mistakes)
    );

    logActivity(
      user.id,
      moduleId,
      `Module ${moduleId} Exercise Submitted`,
      `Scored ${score}/${ex.maxMarks} (${correctCount}/${totalFields} fields correct)`
    );

    return NextResponse.json({
      evaluation: {
        moduleId,
        score,
        maxMarks: ex.maxMarks,
        correctCount,
        totalFields,
        isPassed,
        mistakes,
        expectedAnswers: ex.expectedAnswers,
        explanation: ex.explanation,
        statutoryDistinction: ex.statutoryDistinction,
      },
    });
  } catch (err) {
    console.error("Exercise submission error:", err);
    return NextResponse.json({ error: "Evaluation failed." }, { status: 500 });
  }
}
