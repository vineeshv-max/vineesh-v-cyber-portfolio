"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Cpu,
  Globe,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { SKILL_CATEGORIES } from "@/lib/constants";
import type { Skill, SkillCategory } from "@/lib/types";
import { SectionReveal, TextReveal } from "./SectionReveal";

interface SkillsSectionProps {
  skills: Skill[];
}

const CATEGORY_ICON: Record<SkillCategory, React.ComponentType<{ className?: string }>> = {
  "Programming Languages": Code2,
  "Web Development": Globe,
  Cybersecurity: ShieldAlert,
  "Computer Science Fundamentals": Cpu,
  "Tools and Technologies": Wrench,
  "AI Development": BrainCircuit,
};

export function SkillsSection({ skills }: SkillsSectionProps) {
  const categories = SKILL_CATEGORIES.filter((cat) =>
    skills.some((s) => s.category === cat)
  );
  const [selected, setSelected] = useState<SkillCategory | "All">("All");

  const visibleSkills =
    selected === "All"
      ? [...skills].sort((a, b) => a.sortOrder - b.sortOrder)
      : skills
          .filter((s) => s.category === selected)
          .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section id="skills" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="section-eyebrow">02 · Technical Stack</span>
            <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
              Skills &amp; <span className="cyber-heading-silver">Capabilities</span>
            </TextReveal>
          </div>
          <SectionReveal delay={0.1}>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Verified capabilities drawn directly from resume and credentials — suspended inside the main technical vault.
            </p>
          </SectionReveal>
        </div>

        {/* SINGLE MAIN "SKILLS" CONTAINER BOX */}
        <SectionReveal delay={0.1} className="mt-12">
          <div className="noir-panel relative overflow-hidden rounded-[2.2rem] border-white/10 p-6 sm:p-8 lg:p-10 shadow-glow-strong">
            {/* Subtle internal ambient glows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/4 h-56 w-72 rounded-full bg-cyan-400/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-72 rounded-full bg-violet-500/10 blur-3xl"
            />

            {/* Main Box Header + Category Filter Pills */}
            <div className="relative flex flex-col justify-between gap-5 pb-6 lg:flex-row lg:items-center">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
                <span className="font-display text-lg font-bold tracking-[0.2em] text-white uppercase">
                  Skills
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
                  {visibleSkills.length} active
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["All", ...categories] as Array<SkillCategory | "All">).map((cat) => {
                  const active = selected === cat;
                  const Icon = cat === "All" ? null : CATEGORY_ICON[cat];
                  const count =
                    cat === "All"
                      ? skills.length
                      : skills.filter((s) => s.category === cat).length;

                  return (
                    <button
                      key={cat}
                      type="button"
                      data-cursor="button"
                      onClick={() => setSelected(cat)}
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium transition ${
                        active ? "text-white" : "text-slate-400 hover:text-slate-100"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="skill-tab-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full border border-cyan-300/35 bg-gradient-to-r from-cyan-400/15 to-violet-500/15 shadow-[0_0_18px_rgba(34,211,238,0.16)]"
                        />
                      )}
                      {Icon && <Icon className="h-3 w-3 text-cyan-300" />}
                      {cat}
                      <span className="font-mono text-[10px] text-slate-500">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Glowing Horizontal Mounting Rail inside the main box */}
            <div className="relative h-[2px] w-full rounded-full bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.5)]" />

            {/* Hanging Skill Boxes Grid (each item hangs from a continuous cyber rail) */}
            <motion.div
              layout
              className="relative grid grid-cols-1 gap-x-5 gap-y-6 pb-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <AnimatePresence mode="popLayout">
                {visibleSkills.map((skill, idx) => {
                  const Icon = CATEGORY_ICON[skill.category];
                  // Varied organic tether lengths & sway timings so they feel genuinely suspended
                  const tetherHeight = idx % 3 === 0 ? "h-7" : idx % 3 === 1 ? "h-11" : "h-9";
                  const duration = `${5.4 + (idx % 4) * 0.85}s`;
                  const delay = `${-(idx * 0.7)}s`;
                  const accentViolet = idx % 4 === 2;

                  return (
                    <motion.div
                      key={skill.id}
                      layout
                      initial={{ opacity: 0, y: -14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="relative flex flex-col items-center"
                    >
                      {/* Row-level glowing rack bar so every row hangs cleanly */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -left-2.5 -right-2.5 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent ${
                          idx < 4 ? "lg:opacity-0" : ""
                        }`}
                      />

                      <div
                        style={{
                          transformOrigin: "top center",
                          animationDuration: duration,
                          animationDelay: delay,
                        }}
                        className="group flex w-full flex-1 flex-col items-center animate-pendulum hover:[animation-play-state:paused]"
                      >
                        {/* Top Anchor Node on the Rail */}
                        <span
                          aria-hidden="true"
                          className={`-mt-[4px] h-2.5 w-2.5 rounded-full border border-white/40 transition duration-300 ${
                            accentViolet
                              ? "bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.85)]"
                              : "bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.85)]"
                          } group-hover:scale-125`}
                        />

                        {/* Vertical Glowing Hanging Cable */}
                        <span
                          aria-hidden="true"
                          className={`w-[1.5px] ${tetherHeight} bg-gradient-to-b ${
                            accentViolet
                              ? "from-violet-400/75 via-violet-300/35 to-cyan-300/60"
                              : "from-cyan-300/75 via-sky-400/35 to-cyan-300/65"
                          } transition-all duration-300 group-hover:w-[2px] group-hover:shadow-[0_0_12px_rgba(34,211,238,0.75)]`}
                        />

                        {/* Hanging Skill Card */}
                        <div className="noir-panel cyber-glass-hover relative flex w-full flex-1 flex-col justify-between rounded-2xl border-white/12 p-5 transition duration-300 group-hover:-translate-y-1 group-hover:border-cyan-300/45">
                          {/* Small metal clasp / eyelet at top center of card */}
                          <span
                            aria-hidden="true"
                            className={`absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border bg-noir-950 ${
                              accentViolet ? "border-violet-300/70" : "border-cyan-300/70"
                            }`}
                          />

                          <div>
                            <div className="flex items-start justify-between gap-2.5">
                              <span
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] transition ${
                                  accentViolet
                                    ? "text-violet-300 group-hover:border-violet-300/40 group-hover:text-white"
                                    : "text-cyan-300 group-hover:border-cyan-300/40 group-hover:text-white"
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              {skill.proficiencyLevel && (
                                <span className="rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                                  {skill.proficiencyLevel}
                                </span>
                              )}
                            </div>
                            <h3 className="mt-3.5 font-display text-base font-semibold text-white transition group-hover:text-cyan-200">
                              {skill.name}
                            </h3>
                            {skill.description && (
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                                {skill.description}
                              </p>
                            )}
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 font-mono text-[9.5px] text-slate-500">
                            <span className="truncate">{skill.category}</span>
                            {skill.source && (
                              <span className="ml-2 shrink-0 text-cyan-300/75">
                                {skill.source.split("&")[0].trim()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
