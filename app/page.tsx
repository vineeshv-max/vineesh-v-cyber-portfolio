import { readPortfolioDb } from "@/lib/db";
import { PortfolioClient } from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await readPortfolioDb();
  const activeResume = data.resumes.find((r) => r.isActive) ?? data.resumes[0] ?? null;

  return (
    <PortfolioClient
      profile={data.profile}
      skills={data.skills}
      education={data.education}
      experiences={data.experiences}
      projects={data.projects}
      certificates={data.certificates}
      achievements={data.achievements}
      activeResume={activeResume}
    />
  );
}
