import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getStorageMode, readPortfolioDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const data = await readPortfolioDb();
    return NextResponse.json({ ...data, storageMode: getStorageMode() });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin GET error:", err);
    return NextResponse.json({ error: "Failed to load admin data." }, { status: 500 });
  }
}
