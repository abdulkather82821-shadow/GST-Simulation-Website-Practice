import { NextResponse } from "next/server";
import { getDb, getStorageStatus } from "@/lib/db";

export async function GET() {
  try {
    const status = getStorageStatus();
    const db = await getDb();
    const row = await db
      .prepare("SELECT COUNT(*) as cnt FROM users")
      .get<{ cnt: number | string }>();

    return NextResponse.json({
      ok: true,
      driver: db.driver,
      persistent: status.persistent,
      usersCount: Number(row?.cnt ?? 0),
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { ok: false, error: "Database connection failed." },
      { status: 500 }
    );
  }
}
