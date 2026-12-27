import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Terminal,
} from "lucide-react";
import { readPortfolioDb } from "@/lib/db";
import { safeExternalUrl } from "@/lib/utils";
import { CyberneticBackground } from "@/components/CyberneticBackground";
import { Footer } from "@/components/Footer";
import { BrandMark } from "@/components/PremiumNavbar";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await readPortfolioDb();
  const project = data.projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.name,
    description: project.shortDescription,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await readPortfolioDb();
  const project = data.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const github = safeExternalUrl(project.githubUrl);
  const live = safeExternalUrl(project.liveUrl);

  return (
    <div className="relative flex min-h-screen flex-col">
      <CyberneticBackground subtle />

      <header className="relative z-20 border-b border-white/10 bg-noir-950/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" data-cursor="link" className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
              <BrandMark />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300">
              {data.profile.fullName}
            </span>
          </Link>
          <Link
            href="/#projects"
            data-cursor="button"
            className="cyber-btn-secondary px-4 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Projects
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            {project.status}
          </span>
          <span className="font-mono text-xs text-sky-400/80">
            /{project.slug}
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
          <span className="cyber-heading-gradient">{project.name}</span>
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
          {project.shortDescription}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {github && (
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="cyber-btn-primary"
            >
              <Github className="h-4 w-4" />
              GitHub Repository
            </a>
          )}
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="cyber-btn-secondary"
            >
              <ExternalLink className="h-4 w-4" />
              Live Deployment
            </a>
          )}
          {!github && !live && (
            <div className="rounded-xl border border-sky-400/20 bg-navy-900/60 px-4 py-2 font-mono text-xs text-slate-400">
              Repository &amp; live demo URLs can be attached from the Admin Dashboard.
            </div>
          )}
        </div>

        {/* Hero Preview */}
        <div className="cyber-glass mt-10 overflow-hidden rounded-3xl p-3">
          {project.thumbnailUrl ? (
            <img
              src={project.thumbnailUrl}
              alt={project.name}
              className="max-h-[460px] w-full rounded-2xl object-cover"
            />
          ) : (
            <div className="cyber-grid-bg flex h-64 flex-col items-center justify-center rounded-2xl border border-cyan-400/20 bg-navy-950/90 p-6 text-center">
              <Terminal className="h-12 w-12 text-cyan-300" />
              <div className="mt-4 font-display text-xl font-bold text-white">
                {project.name}
              </div>
              <div className="mt-1 font-mono text-xs text-cyan-300/80">
                {project.techStack.join(" · ")}
              </div>
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="cyber-glass rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-white">
                Project Overview
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
                {project.detailedDescription.split(/\n{2,}/).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            {project.highlights.length > 0 && (
              <div className="cyber-glass rounded-3xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-white">
                  Key Highlights
                </h2>
                <ul className="mt-4 space-y-3">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3 text-sm text-slate-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="cyber-glass rounded-3xl p-6">
              <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Layers className="h-4 w-4 text-cyan-300" />
                Technology Stack
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 font-mono text-xs text-cyan-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <div className="relative z-10">
        <Footer profile={data.profile} />
      </div>
    </div>
  );
}
