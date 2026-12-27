import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { mutatePortfolioDb } from "@/lib/db";
import { removeStoredFile } from "@/lib/storage";
import { generateId } from "@/lib/utils";

const publishResumeSchema = z.object({
  fileName: z.string().trim().min(1),
  originalFileName: z.string().trim().min(1),
  fileUrl: z.string().trim().min(1),
  fileSize: z.number().int().nonnegative(),
  extractedSummary: z.string().trim().max(1500).optional(),
  applyProfileUpdates: z.boolean().optional(),
  profileUpdates: z
    .object({
      fullName: z.string().trim().optional(),
      professionalTitle: z.string().trim().optional(),
      email: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      linkedin: z.string().trim().optional(),
      github: z.string().trim().optional(),
      shortIntro: z.string().trim().optional(),
      languages: z.array(z.string().trim()).optional(),
    })
    .optional(),
});

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = publishResumeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid resume payload." },
        { status: 400 }
      );
    }

    const result = await mutatePortfolioDb((draft) => {
      draft.resumes.forEach((r) => {
        r.isActive = false;
      });
      const resumeEntry = {
        id: generateId("resume"),
        fileName: parsed.data.fileName,
        originalFileName: parsed.data.originalFileName,
        fileUrl: parsed.data.fileUrl,
        fileSize: parsed.data.fileSize,
        uploadedAt: new Date().toISOString(),
        isActive: true,
        extractedSummary: parsed.data.extractedSummary,
      };
      draft.resumes.unshift(resumeEntry);

      if (parsed.data.applyProfileUpdates && parsed.data.profileUpdates) {
        const u = parsed.data.profileUpdates;
        if (u.fullName) draft.profile.fullName = u.fullName;
        if (u.professionalTitle) draft.profile.professionalTitle = u.professionalTitle;
        if (u.email) draft.profile.email = u.email;
        if (u.phone) draft.profile.phone = u.phone;
        if (u.linkedin) draft.profile.socialLinks.linkedin = u.linkedin;
        if (u.github) draft.profile.socialLinks.github = u.github;
        if (u.shortIntro) draft.profile.shortIntro = u.shortIntro;
        if (u.languages && u.languages.length > 0) draft.profile.languages = u.languages;
        draft.profile.updatedAt = new Date().toISOString();
      }

      return { resume: resumeEntry, profile: draft.profile };
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Resume PUT error:", err);
    return NextResponse.json({ error: "Failed to publish resume." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "Resume id required." }, { status: 400 });
    }

    let removedUrl: string | null = null;
    const outcome = await mutatePortfolioDb((draft) => {
      if (draft.resumes.length <= 1) return "LAST_RESUME";
      const idx = draft.resumes.findIndex((r) => r.id === id);
      if (idx === -1) return "NOT_FOUND";
      const wasActive = draft.resumes[idx].isActive;
      removedUrl = draft.resumes[idx].fileUrl;
      draft.resumes.splice(idx, 1);
      if (wasActive && draft.resumes[0]) {
        draft.resumes[0].isActive = true;
      }
      return "DELETED";
    });

    if (outcome === "LAST_RESUME") {
      return NextResponse.json({ error: "Cannot delete the only resume." }, { status: 400 });
    }
    if (outcome === "NOT_FOUND") {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 });
    }
    await removeStoredFile(removedUrl);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Resume DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete resume." }, { status: 500 });
  }
}
