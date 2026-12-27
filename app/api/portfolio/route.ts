import { NextResponse } from "next/server";
import { readPortfolioDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readPortfolioDb();
    return NextResponse.json({
      profile: data.profile,
      skills: data.skills,
      education: data.education,
      experiences: data.experiences,
      projects: data.projects,
      certificates: data.certificates,
      achievements: data.achievements,
      activeResume: data.resumes.find((r) => r.isActive) ?? data.resumes[0] ?? null,
    });
  } catch (err) {
    console.error("Portfolio GET error:", err);
    return NextResponse.json({ error: "Failed to load portfolio data." }, { status: 500 });
  }
}
