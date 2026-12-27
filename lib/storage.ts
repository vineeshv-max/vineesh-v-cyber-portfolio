import fs from "fs/promises";
import path from "path";
import { getSupabaseAdmin } from "./db";
import { sanitizeFilename } from "./utils";

export type StorageFolder = "certificates" | "resume" | "photos" | "projects";

export interface StoredFileResult {
  fileName: string;
  fileUrl: string;
  storageProvider: "supabase" | "local";
}

const PUBLIC_UPLOADS_ROOT = path.join(process.cwd(), "public", "uploads");

export async function saveUploadedFile(
  folder: StorageFolder,
  originalFileName: string,
  buffer: Buffer,
  contentType: string
): Promise<StoredFileResult> {
  const safeBase = sanitizeFilename(originalFileName);
  const uniqueName = `${Date.now()}-${safeBase}`;
  const sb = getSupabaseAdmin();

  if (sb) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "portfolio-vault";
    const objectPath = `${folder}/${uniqueName}`;
    const { error } = await sb.storage.from(bucket).upload(objectPath, buffer, {
      contentType,
      upsert: false,
    });
    if (error) {
      throw new Error(`Cloud storage upload failed: ${error.message}`);
    }
    const { data } = sb.storage.from(bucket).getPublicUrl(objectPath);
    return {
      fileName: uniqueName,
      fileUrl: data.publicUrl,
      storageProvider: "supabase",
    };
  }

  const targetDir = path.join(PUBLIC_UPLOADS_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.resolve(targetDir, uniqueName);
  if (!targetPath.startsWith(path.resolve(PUBLIC_UPLOADS_ROOT))) {
    throw new Error("Invalid upload path");
  }
  await fs.writeFile(targetPath, buffer);

  return {
    fileName: uniqueName,
    fileUrl: `/uploads/${folder}/${uniqueName}`,
    storageProvider: "local",
  };
}

export async function removeStoredFile(fileUrl?: string | null): Promise<void> {
  if (!fileUrl) return;
  const sb = getSupabaseAdmin();

  if (sb && fileUrl.includes("/storage/v1/object/public/")) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "portfolio-vault";
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = fileUrl.indexOf(marker);
    if (idx !== -1) {
      const objectPath = decodeURIComponent(fileUrl.slice(idx + marker.length));
      await sb.storage.from(bucket).remove([objectPath]).catch(() => undefined);
    }
    return;
  }

  if (fileUrl.startsWith("/uploads/")) {
    const relative = fileUrl.replace(/^\/uploads\//, "");
    const resolved = path.resolve(PUBLIC_UPLOADS_ROOT, relative);
    if (resolved.startsWith(path.resolve(PUBLIC_UPLOADS_ROOT))) {
      await fs.unlink(resolved).catch(() => undefined);
    }
  }
}
