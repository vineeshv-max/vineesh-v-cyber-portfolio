import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { ALLOWED_RESUME_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { analyzeResumePdf } from "@/lib/extractor";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select a PDF resume file." }, { status: 400 });
    }
    if (!ALLOWED_RESUME_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Resume must be a PDF file." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Resume exceeds 12 MB limit." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const [stored, extracted] = await Promise.all([
      saveUploadedFile("resume", file.name, buffer, "application/pdf"),
      analyzeResumePdf(buffer),
    ]);

    return NextResponse.json({
      fileName: stored.fileName,
      originalFileName: file.name,
      fileUrl: stored.fileUrl,
      fileSize: file.size,
      extracted,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Resume analyze error:", err);
    return NextResponse.json({ error: "Failed to analyze resume PDF." }, { status: 500 });
  }
}
