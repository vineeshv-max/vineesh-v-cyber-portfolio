"use client";

import { ArrowUpRight, Award, Trophy } from "lucide-react";
import type { Achievement } from "@/lib/types";
import { SectionReveal, TextReveal } from "./SectionReveal";

interface AchievementsSectionProps {
  achievements: Achievement[];
}

export function AchievementsSection({ achievements }: AchievementsSectionProps) {
  if (achievements.length === 0) return null;

  return (
    <section id="achievements" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <span className="section-eyebrow">Honors &amp; Milestones</span>
          <TextReveal className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Key <span className="cyber-heading-silver">Achievements</span>
          </TextReveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {achievements.map((ach, idx) => (
            <SectionReveal key={ach.id} delay={idx * 0.08} className="h-full">
              <article className="noir-panel cyber-glass-hover flex h-full flex-col rounded-3xl p-7">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
                    {idx === 0 ? <Trophy className="h-5 w-5" /> : <Award className="h-5 w-5" />}
                  </span>
                  {ach.date && (
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-slate-300">
                      {ach.date}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-display text-lg font-bold text-white">
                  {ach.title}
                </h3>
                {ach.issuer && (
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300/90">
                    {ach.issuer}
                  </p>
                )}
                <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">
                  {ach.description}
                </p>

                {ach.supportingDocUrl && (
                  <a
                    href={ach.supportingDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300 transition hover:text-white"
                  >
                    Document
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </article>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
