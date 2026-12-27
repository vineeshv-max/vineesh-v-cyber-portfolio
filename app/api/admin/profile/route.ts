import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { mutatePortfolioDb } from "@/lib/db";

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  professionalTitle: z.string().trim().min(2).max(160),
  headline: z.string().trim().min(4).max(200),
  roles: z.array(z.string().trim().min(1).max(80)).min(1).max(10),
  shortIntro: z.string().trim().min(10).max(800),
  aboutMe: z.string().trim().min(20).max(5000),
  email: z.string().trim().email(),
  phone: z.string().trim().min(5).max(40),
  location: z.string().trim().min(2).max(120),
  languages: z.array(z.string().trim().min(1).max(40)).max(20),
  heroPhotoUrl: z.string().trim().min(1).max(500),
  aboutPhotoUrl: z.string().trim().min(1).max(500),
  socialLinks: z.object({
    linkedin: z.string().trim().max(300).optional().or(z.literal("")),
    github: z.string().trim().max(300).optional().or(z.literal("")),
    twitter: z.string().trim().max(300).optional().or(z.literal("")),
    website: z.string().trim().max(300).optional().or(z.literal("")),
    instagram: z.string().trim().max(300).optional().or(z.literal("")),
  }),
});

export async function PUT(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
        { status: 400 }
      );
    }

    const updated = await mutatePortfolioDb((draft) => {
      draft.profile = {
        ...parsed.data,
        socialLinks: {
          linkedin: parsed.data.socialLinks.linkedin || undefined,
          github: parsed.data.socialLinks.github || undefined,
          twitter: parsed.data.socialLinks.twitter || undefined,
          website: parsed.data.socialLinks.website || undefined,
          instagram: parsed.data.socialLinks.instagram || undefined,
        },
        updatedAt: new Date().toISOString(),
      };
      return draft.profile;
    });

    return NextResponse.json({ profile: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Profile PUT error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
