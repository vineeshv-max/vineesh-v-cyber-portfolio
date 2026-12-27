"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ExternalLink,
  Github,
  Sparkles,
  FileCheck2,
  Wand2,
  LayoutTemplate,
} from "lucide-react";
import type { Project } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";
import { MagneticButton } from "./MagneticButton";
import { SectionReveal, TextReveal } from "./SectionReveal";
import { TiltCard } from "./TiltCard";

interface ProjectShowcaseProps {
  projects: Project[];
}

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="section-eyebrow">04 · Selected Works</span>
            <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
              Featured <span className="cyber-heading-silver">Projects</span>
            </TextReveal>
          </div>
          <SectionReveal delay={0.1}>
            <Link
              href="/admin"
              data-cursor="link"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300/90 transition hover:text-white"
            >
              Manage in Admin
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </SectionReveal>
        </div>

        {/* Alternating Agency-Grade Editorial Layouts */}
        <div className="mt-16 space-y-24">
          {projects.map((project, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            const reversed = idx % 2 === 1;
            const liveUrl = safeExternalUrl(project.liveUrl);
            const githubUrl = safeExternalUrl(project.githubUrl);

            return (
              <SectionReveal key={project.id} delay={0.08}>
                <article className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                  {/* Large Visual Preview with 3D Tilt & Blue Lighting */}
                  <div className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}>
                    <TiltCard cursorMode="project" maxTilt={5} className="group rounded-[2rem]">
                      <div
                        aria-hidden="true"
                        className="absolute -inset-3 -z-10 rounded-[2.4rem] bg-gradient-to-tr from-blue-600/20 via-cyan-400/12 to-violet-600/18 opacity-60 blur-2xl transition duration-500 group-hover:opacity-100"
                      />
                      <a
                        href={liveUrl ?? `/projects/${project.slug}`}
                        target={liveUrl ? "_blank" : undefined}
                        rel={liveUrl ? "noopener noreferrer" : undefined}
                        className="noir-panel block overflow-hidden rounded-[2rem] border-white/10 p-3 transition duration-500 group-hover:border-cyan-300/35"
                      >
                        {project.thumbnailUrl ? (
                          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.45rem] bg-noir-950">
                            <img
                              src={project.thumbnailUrl}
                              alt={project.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                            />
                          </div>
                        ) : (
                          /* Crafted High-End Editorial Browser Mockup */
                          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.45rem] bg-gradient-to-br from-[#071127] via-[#040916] to-[#0b0a20] p-5 sm:p-7">
                            {/* Subtle ambient light inside preview */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-400/18 blur-3xl transition duration-700 group-hover:scale-125"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-violet-600/18 blur-3xl"
                            />

                            {/* Browser Chrome */}
                            <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-noir-950/70 backdrop-blur-xl transition duration-700 group-hover:scale-[1.02]">
                              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                                </div>
                                <div className="truncate rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 font-mono text-[10px] text-cyan-200/85">
                                  {liveUrl ? liveUrl.replace(/^https?:\/\//, "") : project.slug}
                                </div>
                                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                              </div>

                              {/* Stylized App Interface Wireframe */}
                              <div className="grid flex-1 grid-cols-12 gap-4 p-4 sm:p-6">
                                <div className="col-span-5 flex flex-col justify-between">
                                  <div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cyan-200">
                                      <Sparkles className="h-2.5 w-2.5" />
                                      Live Web App
                                    </span>
                                    <div className="mt-3 font-display text-lg font-bold leading-tight text-white sm:text-2xl">
                                      {project.name}
                                    </div>
                                    <p className="mt-2 hidden text-[11px] leading-relaxed text-slate-400 sm:block">
                                      ATS-friendly structure &amp; AI-assisted content generation.
                                    </p>
                                  </div>

                                  <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[10px] text-slate-300">
                                      <Wand2 className="h-3 w-3 text-cyan-300" />
                                      AI Content Assist
                                    </div>
                                    <div className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[10px] text-slate-300">
                                      <FileCheck2 className="h-3 w-3 text-emerald-300" />
                                      ATS-Ready Export
                                    </div>
                                    <div className="hidden items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[10px] text-slate-300 sm:flex">
                                      <LayoutTemplate className="h-3 w-3 text-violet-300" />
                                      Responsive Layout
                                    </div>
                                  </div>
                                </div>

                                <div className="col-span-7 flex flex-col justify-center rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                                  <div className="h-3 w-2/5 rounded-full bg-gradient-to-r from-cyan-300/70 to-blue-400/50" />
                                  <div className="mt-2 h-2 w-3/5 rounded-full bg-white/15" />
                                  <div className="mt-5 space-y-2">
                                    <div className="h-2 w-full rounded-full bg-white/10" />
                                    <div className="h-2 w-11/12 rounded-full bg-white/10" />
                                    <div className="h-2 w-4/5 rounded-full bg-white/10" />
                                  </div>
                                  <div className="mt-5 grid grid-cols-2 gap-2">
                                    <div className="h-10 rounded-lg border border-cyan-300/20 bg-cyan-400/5" />
                                    <div className="h-10 rounded-lg border border-violet-300/20 bg-violet-500/5" />
                                  </div>
                                  <div className="mt-4 flex gap-1.5">
                                    <span className="h-1.5 w-8 rounded-full bg-cyan-400/50" />
                                    <span className="h-1.5 w-6 rounded-full bg-white/15" />
                                    <span className="h-1.5 w-10 rounded-full bg-violet-400/40" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </a>
                    </TiltCard>
                  </div>

                  {/* Editorial Project Copy & CTAs */}
                  <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
                    <div className="flex items-center gap-4">
                      <span className="font-display text-5xl font-bold leading-none text-white/[0.12]">
                        {num}
                      </span>
                      <span className="h-[1px] w-10 bg-gradient-to-r from-cyan-300 to-transparent" />
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-emerald-300">
                        {project.status}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                      {project.name}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-slate-300/90 sm:text-[15.5px]">
                      {project.shortDescription}
                    </p>

                    {project.highlights.length > 0 && (
                      <ul className="mt-5 space-y-2 border-l border-white/10 pl-4 text-xs leading-relaxed text-slate-400">
                        {project.highlights.slice(0, 3).map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    )}

                    {/* Technology Stack */}
                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-wide text-sky-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Action CTAs */}
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      {liveUrl && (
                        <MagneticButton>
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="button"
                            className="cyber-btn-primary group px-6 py-3 text-sm"
                          >
                            Launch Live App
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                        </MagneticButton>
                      )}
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="button"
                          className="cyber-btn-secondary px-5 py-3 text-sm"
                        >
                          <Github className="h-4 w-4" />
                          GitHub
                        </a>
                      )}
                      <Link
                        href={`/projects/${project.slug}`}
                        data-cursor="link"
                        className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs uppercase tracking-[0.18em] text-slate-400 transition hover:text-cyan-200"
                      >
                        Case Study
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </SectionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
