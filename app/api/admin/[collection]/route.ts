import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutatePortfolioDb } from "@/lib/db";
import type { PortfolioData } from "@/lib/types";
import { generateId, slugify } from "@/lib/utils";

type AllowedCollection =
  | "skills"
  | "education"
  | "experiences"
  | "projects"
  | "achievements"
  | "messages";

const ALLOWED: AllowedCollection[] = [
  "skills",
  "education",
  "experiences",
  "projects",
  "achievements",
  "messages",
];

function isAllowed(val: string): val is AllowedCollection {
  return ALLOWED.includes(val as AllowedCollection);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ collection: string }> }
) {
  try {
    await requireAdmin();
    const { collection } = await context.params;
    if (!isAllowed(collection) || collection === "messages") {
      return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const now = new Date().toISOString();

    const item = await mutatePortfolioDb((draft) => {
      const id = generateId(collection.slice(0, 4));
      if (collection === "projects") {
        const name = String(body.name ?? "Untitled Project").trim();
        const project = {
          id,
          slug: slugify(String(body.slug || name)),
          name,
          shortDescription: String(body.shortDescription ?? "").trim(),
          detailedDescription: String(body.detailedDescription ?? body.shortDescription ?? "").trim(),
          thumbnailUrl: body.thumbnailUrl ? String(body.thumbnailUrl).trim() : undefined,
          techStack: Array.isArray(body.techStack)
            ? body.techStack.map((s) => String(s).trim()).filter(Boolean)
            : [],
          githubUrl: body.githubUrl ? String(body.githubUrl).trim() : undefined,
          liveUrl: body.liveUrl ? String(body.liveUrl).trim() : undefined,
          status: (body.status as PortfolioData["projects"][0]["status"]) || "Completed",
          featured: Boolean(body.featured),
          highlights: Array.isArray(body.highlights)
            ? body.highlights.map((s) => String(s).trim()).filter(Boolean)
            : [],
          createdAt: now,
          updatedAt: now,
        };
        draft.projects.unshift(project);
        return project;
      }

      if (collection === "skills") {
        const skill = {
          id,
          name: String(body.name ?? "").trim(),
          category: (body.category as PortfolioData["skills"][0]["category"]) || "Tools and Technologies",
          description: body.description ? String(body.description).trim() : undefined,
          proficiencyLevel: body.proficiencyLevel ? String(body.proficiencyLevel).trim() : undefined,
          source: body.source ? String(body.source).trim() : "Manual",
          sortOrder: draft.skills.length + 1,
        };
        draft.skills.push(skill);
        return skill;
      }

      if (collection === "education") {
        const edu = {
          id,
          institution: String(body.institution ?? "").trim(),
          degree: String(body.degree ?? "").trim(),
          duration: String(body.duration ?? "").trim(),
          location: body.location ? String(body.location).trim() : undefined,
          description: body.description ? String(body.description).trim() : undefined,
          skills: Array.isArray(body.skills)
            ? body.skills.map((s) => String(s).trim()).filter(Boolean)
            : [],
          supportingDocUrl: body.supportingDocUrl ? String(body.supportingDocUrl).trim() : undefined,
          logoUrl: body.logoUrl ? String(body.logoUrl).trim() : undefined,
          sortOrder: draft.education.length + 1,
        };
        draft.education.unshift(edu);
        return edu;
      }

      if (collection === "experiences") {
        const exp = {
          id,
          organization: String(body.organization ?? "").trim(),
          role: String(body.role ?? "").trim(),
          duration: String(body.duration ?? "").trim(),
          status: (body.status as PortfolioData["experiences"][0]["status"]) || "completed",
          description: String(body.description ?? "").trim(),
          skills: Array.isArray(body.skills)
            ? body.skills.map((s) => String(s).trim()).filter(Boolean)
            : [],
          supportingDocUrl: body.supportingDocUrl ? String(body.supportingDocUrl).trim() : undefined,
          logoUrl: body.logoUrl ? String(body.logoUrl).trim() : undefined,
          sortOrder: draft.experiences.length + 1,
        };
        draft.experiences.unshift(exp);
        return exp;
      }

      const ach = {
        id,
        title: String(body.title ?? "").trim(),
        issuer: body.issuer ? String(body.issuer).trim() : undefined,
        date: body.date ? String(body.date).trim() : undefined,
        description: String(body.description ?? "").trim(),
        category: body.category ? String(body.category).trim() : undefined,
        supportingDocUrl: body.supportingDocUrl ? String(body.supportingDocUrl).trim() : undefined,
        createdAt: now,
      };
      draft.achievements.unshift(ach);
      return ach;
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin collection POST error:", err);
    return NextResponse.json({ error: "Failed to create record." }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ collection: string }> }
) {
  try {
    await requireAdmin();
    const { collection } = await context.params;
    if (!isAllowed(collection)) {
      return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ error: "Record id is required." }, { status: 400 });
    }

    const updated = await mutatePortfolioDb((draft) => {
      const list = draft[collection] as unknown as Array<Record<string, unknown>>;
      const idx = list.findIndex((entry) => entry.id === id);
      if (idx === -1) return null;

      const merged: Record<string, unknown> = {
        ...list[idx],
        ...body,
        id,
      };
      if (collection === "projects") {
        merged.updatedAt = new Date().toISOString();
        if (typeof body.name === "string" && !body.slug) {
          merged.slug = slugify(body.name);
        }
      }
      list[idx] = merged;
      return merged;
    });

    if (!updated) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin collection PUT error:", err);
    return NextResponse.json({ error: "Failed to update record." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ collection: string }> }
) {
  try {
    await requireAdmin();
    const { collection } = await context.params;
    if (!isAllowed(collection)) {
      return NextResponse.json({ error: "Invalid collection." }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json({ error: "Record id is required." }, { status: 400 });
    }

    const deleted = await mutatePortfolioDb((draft) => {
      const list = draft[collection] as Array<{ id: string }>;
      const idx = list.findIndex((entry) => entry.id === id);
      if (idx === -1) return false;
      list.splice(idx, 1);
      return true;
    });

    if (!deleted) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin collection DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete record." }, { status: 500 });
  }
}
