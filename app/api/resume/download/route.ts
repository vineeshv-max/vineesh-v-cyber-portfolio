import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { readPortfolioDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readPortfolioDb();
    const active = data.resumes.find((r) => r.isActive) ?? data.resumes[0];
    if (!active) {
      return NextResponse.json({ error: "No resume available." }, { status: 404 });
    }

    if (active.fileUrl.startsWith("http://") || active.fileUrl.startsWith("https://")) {
      const upstream = await fetch(active.fileUrl);
      if (!upstream.ok) {
        return NextResponse.json({ error: "Failed to retrieve resume file." }, { status: 502 });
      }
      const bytes = await upstream.arrayBuffer();
      return new NextResponse(bytes, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="VINEESH_V_Resume.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const relative = active.fileUrl.replace(/^\/+/, "");
    const absPath = path.resolve(process.cwd(), "public", relative);
    const publicRoot = path.resolve(process.cwd(), "public");
    if (!absPath.startsWith(publicRoot)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const buffer = await fs.readFile(absPath);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="VINEESH_V_Resume.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Resume download error:", err);
    return NextResponse.json({ error: "Resume download failed." }, { status: 500 });
  }
}
