"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, Cpu, Globe, ShieldCheck, Sparkles } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { SectionReveal, TextReveal } from "./SectionReveal";

export const BLOG_URL = "https://cyberaitoolshub.blogspot.com";
export const BLOG_NAME = "Cyber AI Tools Hub";

export function BlogSection() {
  return (
    <section id="blog" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="section-eyebrow">05 · Publication</span>
            <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
              My <span className="cyber-heading-silver">Blog</span>
            </TextReveal>
          </div>
          <SectionReveal delay={0.1}>
            <Link
              href="/blog"
              data-cursor="link"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300/90 transition hover:text-white"
            >
              Open Full Blog Page
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </SectionReveal>
        </div>

        <SectionReveal delay={0.12} className="mt-12">
          <div className="noir-panel cyber-glass-hover group relative overflow-hidden rounded-[2.2rem] p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-400/14 blur-3xl transition duration-700 group-hover:bg-cyan-400/22"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-violet-600/14 blur-3xl"
            />

            <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-200">
                  <Globe className="h-3.5 w-3.5" />
                  cyberaitoolshub.blogspot.com
                </div>

                <h3 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {BLOG_NAME}
                </h3>

                {/* Requested concise summary below the blog title & link */}
                <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-300/90 sm:text-[15.5px]">
                  A curated tech publication exploring the intersection of cybersecurity and artificial intelligence.
                  Cyber AI Tools Hub shares practical AI tool breakdowns, productivity workflows, cybersecurity
                  learning resources, and automation guides built for students, developers, and emerging security professionals.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-300">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                    Cybersecurity
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    AI Tools
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                    <Cpu className="h-3.5 w-3.5 text-sky-300" />
                    Automation
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                <MagneticButton>
                  <a
                    href={BLOG_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="button"
                    className="cyber-btn-primary w-full px-7 py-3.5 sm:w-auto"
                  >
                    <BookOpen className="h-4 w-4" />
                    Visit Blog
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </MagneticButton>
                <Link
                  href="/blog"
                  data-cursor="link"
                  className="cyber-btn-secondary w-full px-6 py-3 sm:w-auto"
                >
                  Read Summary &amp; Overview
                </Link>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
