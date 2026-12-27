import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { ALLOWED_CERTIFICATE_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { analyzeCertificateFile } from "@/lib/extractor";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select a certificate file (PDF, PNG, JPG)." }, { status: 400 });
    }
    if (!ALLOWED_CERTIFICATE_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF, PNG, JPG, and WEBP certificates are supported." },
        { status: 400 }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "File exceeds 12 MB limit." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const [stored, extracted] = await Promise.all([
      saveUploadedFile("certificates", file.name, buffer, file.type),
      analyzeCertificateFile(buffer, file.type, file.name),
    ]);

    return NextResponse.json({
      fileUrl: stored.fileUrl,
      fileName: stored.fileName,
      originalFileName: file.name,
      fileMimeType: file.type,
      storageProvider: stored.storageProvider,
      extracted,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Certificate analyze error:", err);
    return NextResponse.json({ error: "Failed to analyze certificate." }, { status: 500 });
  }
}
