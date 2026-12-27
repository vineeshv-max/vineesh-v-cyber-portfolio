"use client";

import { Code2, Globe2, MapPin, Shield, Sparkles } from "lucide-react";
import type { Profile } from "@/lib/types";
import { SectionReveal, TextReveal } from "./SectionReveal";

interface AboutSectionProps {
  profile: Profile;
  stats: {
    certificates: number;
    internships: number;
    skills: number;
    languages: number;
  };
}

const PILLARS = [
  {
    num: "01",
    icon: Shield,
    title: "Cybersecurity",
    text: "Undergraduate specialization focused on defensive fundamentals, secure computing, and an upcoming internship at AEX Senora.",
  },
  {
    num: "02",
    icon: Code2,
    title: "Software & Web Engineering",
    text: "Six months of practical full-stack internship experience shipping responsive interfaces, backends, and database integrations.",
  },
  {
    num: "03",
    icon: Sparkles,
    title: "Applied AI Systems",
    text: "Building intelligent tools like AI Resume Builder and exploring automation workflows through MCP & emerging AI tooling.",
  },
];

export function AboutSection({ profile, stats }: AboutSectionProps) {
  const paragraphs = profile.aboutMe.split(/\n{2,}/).filter(Boolean);

  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Heading */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="section-eyebrow">01 · Profile</span>
            <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
              About <span className="cyber-heading-silver">Me</span>
            </TextReveal>
          </div>
          <SectionReveal className="lg:col-span-5 lg:pb-2" delay={0.1}>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-400">
              <MapPin className="mr-1.5 inline h-3.5 w-3.5 text-cyan-300" />
              {profile.location}
            </p>
          </SectionReveal>
        </div>

        {/* Asymmetrical Editorial Layout */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Real Studio Portrait with Editorial Framing */}
          <SectionReveal className="lg:col-span-4" delay={0.08}>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-slate-200/95 via-slate-100 to-slate-200/90 shadow-card">
              <img
                src={profile.aboutPhotoUrl}
                alt={`${profile.fullName} — Studio Portrait`}
                loading="lazy"
                className="aspect-[3/4] w-full object-contain object-bottom pt-4"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void via-void/35 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
                <span className="font-display font-semibold tracking-wider text-white">
                  {profile.fullName}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                  B.E. CSE (CS)
                </span>
              </div>
            </div>

            {/* Spoken Languages Line */}
            <div className="mt-8 border-t border-white/10 pt-5">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
                <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
                Languages
              </div>
              <p className="mt-2.5 text-sm font-medium tracking-wide text-slate-200">
                {profile.languages.join("  ·  ")}
              </p>
            </div>
          </SectionReveal>

          {/* Right: Editorial Narrative + Real-Data Metrics + Focus Areas */}
          <div className="flex flex-col justify-between lg:col-span-8">
            <SectionReveal
              delay={0.14}
              className="space-y-6 text-base leading-8 text-slate-300/90 sm:text-[17.5px]"
            >
              {paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? "text-lg font-light text-slate-100 sm:text-xl sm:leading-9"
                      : ""
                  }
                >
                  {para}
                </p>
              ))}
            </SectionReveal>

            {/* Real Data Metrics — Hairline Editorial Strip */}
            <SectionReveal
              delay={0.2}
              className="mt-12 grid grid-cols-2 gap-8 border-y border-white/10 py-8 sm:grid-cols-4"
            >
              {[
                { val: String(stats.certificates).padStart(2, "0"), label: "Verified Certs" },
                { val: String(stats.internships).padStart(2, "0"), label: "Internships" },
                { val: String(stats.skills).padStart(2, "0"), label: "Core Skills" },
                { val: String(stats.languages).padStart(2, "0"), label: "Languages" },
              ].map((m) => (
                <div key={m.label}>
                  <div className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    {m.val}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300/80">
                    {m.label}
                  </div>
                </div>
              ))}
            </SectionReveal>

            {/* Clean Editorial Focus List */}
            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
              {PILLARS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <SectionReveal key={item.title} delay={0.12 + idx * 0.08}>
                    <div className="group flex flex-col">
                      <div className="flex items-center justify-between">
                        <Icon className="h-5 w-5 text-cyan-300 transition group-hover:text-violet-300" />
                        <span className="font-mono text-[11px] text-slate-600">
                          {item.num}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-slate-400">
                        {item.text}
                      </p>
                    </div>
                  </SectionReveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
