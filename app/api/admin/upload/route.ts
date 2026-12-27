import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { saveUploadedFile, type StorageFolder } from "@/lib/storage";

const ALLOWED_FOLDERS: StorageFolder[] = ["photos", "projects", "certificates", "resume"];
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const form = await req.formData();
    const file = form.get("file");
    const folderInput = String(form.get("folder") ?? "projects");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    if (!ALLOWED_FOLDERS.includes(folderInput as StorageFolder)) {
      return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "File exceeds 12 MB limit." }, { status: 400 });
    }
    if (!ALLOWED_MIME.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PDF, PNG, JPG, or WEBP." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await saveUploadedFile(
      folderInput as StorageFolder,
      file.name,
      buffer,
      file.type
    );

    return NextResponse.json({
      fileName: stored.fileName,
      fileUrl: stored.fileUrl,
      mimeType: file.type,
      fileSize: file.size,
      storageProvider: stored.storageProvider,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Upload POST error:", err);
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
