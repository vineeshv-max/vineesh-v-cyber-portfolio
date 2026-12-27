"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Github,
  Layers,
  Terminal,
} from "lucide-react";
import type { Project } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section id="projects" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
              04 // Selected Engineering Work
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Project Showcase
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              Hover any project card to engage target lock. Unlimited projects can be added directly from the Admin Dashboard.
            </p>
          </div>
          <Link
            href="/admin"
            data-cursor="link"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-300 transition hover:text-cyan-200"
          >
            + Manage Projects
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => {
            const github = safeExternalUrl(project.githubUrl);
            const live = safeExternalUrl(project.liveUrl);

            return (
              <motion.article
                key={project.id}
                data-cursor="project"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: idx * 0.06 }}
                className="cyber-glass cyber-glass-hover group flex h-full flex-col overflow-hidden rounded-3xl"
              >
                {/* Project Thumbnail or sleek cyber UI preview */}
                <div className="relative h-48 w-full overflow-hidden border-b border-sky-400/15 bg-navy-950">
                  {project.thumbnailUrl ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={project.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="cyber-grid-bg relative flex h-full w-full flex-col justify-between p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                        </div>
                        <Terminal className="h-4 w-4 text-cyan-400/80" />
                      </div>
                      <div className="rounded-xl border border-cyan-400/20 bg-void/70 p-3 font-mono text-[11px] leading-relaxed text-cyan-200/90">
                        <div className="text-slate-500">// module: {project.slug}</div>
                        <div>
                          <span className="text-sky-400">const</span> status ={" "}
                          <span className="text-emerald-300">&quot;{project.status}&quot;</span>;
                        </div>
                        <div className="mt-1 truncate text-slate-300">
                          stack: [{project.techStack.slice(0, 3).join(", ")}]
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Status Pill */}
                  <span className="absolute right-3 top-3 rounded-full border border-emerald-400/35 bg-void/80 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                    {project.status}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-white transition group-hover:text-cyan-200">
                      {project.name}
                    </h3>
                    <Layers className="mt-1 h-4 w-4 shrink-0 text-cyan-400/70" />
                  </div>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-300/90">
                    {project.shortDescription}
                  </p>

                  {/* Tech Stack */}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-sky-400/20 bg-navy-800/70 px-2.5 py-1 font-mono text-[10px] text-sky-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-sky-400/15 pt-4">
                    <Link
                      href={`/projects/${project.slug}`}
                      data-cursor="button"
                      className="cyber-btn-primary flex-1 py-2 text-xs"
                    >
                      View Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {github && (
                      <a
                        href={github}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="link"
                        aria-label="GitHub repository"
                        className="cyber-btn-secondary px-3 py-2 text-xs"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                    )}
                    {live && (
                      <a
                        href={live}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="link"
                        aria-label="Live deployment"
                        className="cyber-btn-secondary px-3 py-2 text-xs"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}

          {/* Subtle future slot card pointing to Admin */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.48, delay: 0.1 }}
            className="flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-dashed border-sky-400/25 bg-navy-950/40 p-8 text-center"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
              <Code2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-200">
              More Builds Coming Soon
            </h3>
            <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-slate-400">
              Add new cybersecurity tools, full-stack apps, and AI experiments anytime via the Admin Dashboard.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
