import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CERTIFICATE_CATEGORIES } from "@/lib/constants";
import { mutatePortfolioDb } from "@/lib/db";
import { removeStoredFile } from "@/lib/storage";
import type { CertificateCategory } from "@/lib/types";
import { extractYear, generateId } from "@/lib/utils";

const certSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Certificate title is required.").max(200),
  recipientName: z.string().trim().min(2).max(120),
  issuingOrganization: z.string().trim().min(1, "Issuing organization is required.").max(180),
  issueDate: z.string().trim().min(1, "Issue date is required.").max(80),
  year: z.number().int().min(1990).max(2100).optional(),
  category: z.enum(CERTIFICATE_CATEGORIES as [CertificateCategory, ...CertificateCategory[]]),
  certificateType: z.string().trim().min(2).max(140),
  credentialId: z.string().trim().max(120).optional().or(z.literal("")),
  verificationUrl: z.string().trim().max(500).optional().or(z.literal("")),
  skills: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  fileUrl: z.string().trim().min(1).max(500),
  fileMimeType: z.string().trim().min(3).max(80),
  originalFileName: z.string().trim().min(1).max(200),
  scoreOrDetails: z.string().trim().max(300).optional().or(z.literal("")),
  needsReview: z.boolean().optional(),
  reviewNotes: z.string().trim().max(400).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = certSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid certificate fields." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const saved = await mutatePortfolioDb((draft) => {
      const cert = {
        id: generateId("cert"),
        ...parsed.data,
        year: parsed.data.year ?? extractYear(parsed.data.issueDate),
        credentialId: parsed.data.credentialId || undefined,
        verificationUrl: parsed.data.verificationUrl || undefined,
        scoreOrDetails: parsed.data.scoreOrDetails || undefined,
        needsReview: Boolean(parsed.data.needsReview),
        reviewNotes: parsed.data.reviewNotes || undefined,
        createdAt: now,
        updatedAt: now,
      };
      draft.certificates.unshift(cert);
      return cert;
    });

    return NextResponse.json({ certificate: saved }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Certificate POST error:", err);
    return NextResponse.json({ error: "Failed to save certificate." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = certSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: parsed.error?.issues[0]?.message ?? "Certificate id and valid fields required." },
        { status: 400 }
      );
    }

    let previousFileToDelete: string | null = null;
    const updated = await mutatePortfolioDb((draft) => {
      const idx = draft.certificates.findIndex((c) => c.id === parsed.data.id);
      if (idx === -1) return null;
      const existing = draft.certificates[idx];
      if (existing.fileUrl !== parsed.data.fileUrl) {
        previousFileToDelete = existing.fileUrl;
      }
      const nextCert = {
        ...existing,
        ...parsed.data,
        id: existing.id,
        year: parsed.data.year ?? extractYear(parsed.data.issueDate),
        credentialId: parsed.data.credentialId || undefined,
        verificationUrl: parsed.data.verificationUrl || undefined,
        scoreOrDetails: parsed.data.scoreOrDetails || undefined,
        needsReview: Boolean(parsed.data.needsReview),
        reviewNotes: parsed.data.reviewNotes || undefined,
        updatedAt: new Date().toISOString(),
      };
      draft.certificates[idx] = nextCert;
      return nextCert;
    });

    if (!updated) {
      return NextResponse.json({ error: "Certificate not found." }, { status: 404 });
    }
    if (previousFileToDelete) {
      await removeStoredFile(previousFileToDelete);
    }

    return NextResponse.json({ certificate: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Certificate PUT error:", err);
    return NextResponse.json({ error: "Failed to update certificate." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "Certificate id required." }, { status: 400 });
    }

    let removedUrl: string | null = null;
    const ok = await mutatePortfolioDb((draft) => {
      const idx = draft.certificates.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      removedUrl = draft.certificates[idx].fileUrl;
      draft.certificates.splice(idx, 1);
      return true;
    });

    if (!ok) {
      return NextResponse.json({ error: "Certificate not found." }, { status: 404 });
    }
    await removeStoredFile(removedUrl);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Certificate DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete certificate." }, { status: 500 });
  }
}
