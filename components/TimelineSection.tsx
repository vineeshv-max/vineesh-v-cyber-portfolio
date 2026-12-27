"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Briefcase, GraduationCap } from "lucide-react";
import type { Education, Experience } from "@/lib/types";
import { SectionReveal, TextReveal } from "./SectionReveal";

interface TimelineSectionProps {
  education: Education[];
  experiences: Experience[];
}

export function TimelineSection({ education, experiences }: TimelineSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 30%"],
  });
  const spineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const upcoming = experiences.filter((e) => e.status === "upcoming");
  const completed = experiences.filter((e) => e.status !== "upcoming");

  return (
    <section id="timeline" ref={containerRef} className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <span className="section-eyebrow">03 · Trajectory</span>
          <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            Experience &amp; <span className="cyber-heading-silver">Education</span>
          </TextReveal>
        </div>

        {/* Cinematic Scroll-Drawn Timeline */}
        <div className="relative mt-16 pl-7 sm:pl-12">
          {/* Base muted spine */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-[1px] bg-white/10 sm:left-4"
          />
          {/* Animated electric cyan-violet spine */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: spineScale, transformOrigin: "top" }}
            className="absolute bottom-2 left-2.5 top-2 w-[2px] bg-gradient-to-b from-cyan-300 via-blue-500 to-violet-500 shadow-[0_0_16px_rgba(34,211,238,0.55)] sm:left-[15.5px]"
          />

          <div className="space-y-10">
            {/* Upcoming Experience */}
            {upcoming.map((exp, idx) => (
              <SectionReveal key={exp.id} delay={idx * 0.06} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-8 h-3.5 w-3.5 rounded-full border-2 border-amber-300 bg-void shadow-[0_0_16px_rgba(251,191,36,0.85)] sm:-left-[39px]"
                />
                <article className="noir-panel cyber-glass-hover grid grid-cols-1 gap-6 rounded-3xl p-7 sm:p-9 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200">
                      <Briefcase className="h-3 w-3" />
                      Upcoming Experience
                    </div>
                    <div className="mt-4 font-mono text-xs tracking-wider text-slate-400">
                      {exp.duration}
                    </div>
                  </div>
                  <div className="lg:col-span-8">
                    <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {exp.organization}
                    </h3>
                    <p className="mt-1 text-base font-medium text-amber-200/95">
                      {exp.role}
                    </p>
                    <p className="mt-4 text-sm leading-7 text-slate-300">
                      {exp.description}
                    </p>
                    {exp.skills.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {exp.skills.map((s) => (
                          <span
                            key={s}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-slate-200"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              </SectionReveal>
            ))}

            {/* Completed Experience */}
            {completed.map((exp, idx) => (
              <SectionReveal key={exp.id} delay={0.08 + idx * 0.06} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-8 h-3.5 w-3.5 rounded-full border-2 border-cyan-300 bg-void shadow-[0_0_16px_rgba(34,211,238,0.85)] sm:-left-[39px]"
                />
                <article className="noir-panel cyber-glass-hover grid grid-cols-1 gap-6 rounded-3xl p-7 sm:p-9 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
                      <Briefcase className="h-3 w-3" />
                      Completed Experience
                    </div>
                    <div className="mt-4 font-mono text-xs tracking-wider text-slate-400">
                      {exp.duration}
                    </div>
                    {exp.supportingDocUrl && (
                      <a
                        href={exp.supportingDocUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="link"
                        className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300 transition hover:text-white"
                      >
                        Certificate
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  <div className="lg:col-span-8">
                    <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {exp.organization}
                    </h3>
                    <p className="mt-1 text-base font-medium text-cyan-200">
                      {exp.role}
                    </p>
                    <p className="mt-4 text-sm leading-7 text-slate-300">
                      {exp.description}
                    </p>
                    {exp.skills.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {exp.skills.map((s) => (
                          <span
                            key={s}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-slate-200"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              </SectionReveal>
            ))}

            {/* Education */}
            {education.map((edu, idx) => (
              <SectionReveal key={edu.id} delay={0.14 + idx * 0.06} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-8 h-3.5 w-3.5 rounded-full border-2 border-violet-400 bg-void shadow-[0_0_16px_rgba(167,139,250,0.85)] sm:-left-[39px]"
                />
                <article className="noir-panel cyber-glass-hover grid grid-cols-1 gap-6 rounded-3xl p-7 sm:p-9 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-200">
                      <GraduationCap className="h-3.5 w-3.5" />
                      Education
                    </div>
                    <div className="mt-4 font-mono text-xs tracking-wider text-slate-400">
                      {edu.duration}
                    </div>
                    {edu.location && (
                      <div className="mt-1 font-mono text-[11px] text-slate-500">
                        {edu.location}
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-8">
                    <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {edu.institution}
                    </h3>
                    <p className="mt-1 text-base font-medium text-violet-200">
                      {edu.degree}
                    </p>
                    {edu.description && (
                      <p className="mt-4 text-sm leading-7 text-slate-300">
                        {edu.description}
                      </p>
                    )}
                    {edu.skills.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {edu.skills.map((s) => (
                          <span
                            key={s}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-slate-200"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              </SectionReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
