"use client";

import { Download, Eye, FileText, ShieldCheck } from "lucide-react";
import type { Profile, ResumeFile } from "@/lib/types";
import { formatBytes } from "@/lib/utils";
import { MagneticButton } from "./MagneticButton";
import { SectionReveal, TextReveal } from "./SectionReveal";

interface ResumeShowcaseProps {
  profile: Profile;
  resume: ResumeFile | null;
  onOpenResume: () => void;
}

export function ResumeShowcase({ profile, resume, onOpenResume }: ResumeShowcaseProps) {
  return (
    <section id="resume" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="animated-border-shell rounded-[2.4rem] shadow-glow-strong">
          <div className="relative grid grid-cols-1 items-center gap-10 rounded-[2.34rem] bg-gradient-to-br from-[#070f22] via-[#040711] to-[#0b0820] p-8 sm:p-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <span className="section-eyebrow">07 · Curriculum Vitae</span>
              <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
                Official <span className="cyber-heading-gradient">Resume</span>
              </TextReveal>
              <SectionReveal delay={0.1}>
                <p className="mt-5 text-sm leading-8 text-slate-300/90 sm:text-[15.5px]">
                  Review or download the latest approved PDF resume for{" "}
                  <strong className="text-white">{profile.fullName}</strong> — detailing B.E. Cyber Security academics, internships at AEX Senora &amp; Smarted Innovations, technical stack, languages, and selected engineering work.
                </p>

                {resume && (
                  <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Active PDF
                    </span>
                    <span>{resume.originalFileName}</span>
                    <span>·</span>
                    <span>{formatBytes(resume.fileSize)}</span>
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <MagneticButton>
                    <button
                      type="button"
                      onClick={onOpenResume}
                      data-cursor="button"
                      className="cyber-btn-primary px-7 py-3.5"
                    >
                      <Eye className="h-4 w-4" />
                      View Resume
                    </button>
                  </MagneticButton>
                  <MagneticButton>
                    <a
                      href="/api/resume/download"
                      data-cursor="button"
                      className="cyber-btn-secondary px-6 py-3.5"
                    >
                      <Download className="h-4 w-4 text-cyan-300" />
                      Download PDF
                    </a>
                  </MagneticButton>
                </div>
              </SectionReveal>
            </div>

            {/* Elegant Embedded Document Preview */}
            <SectionReveal delay={0.16} className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-noir-950/85 p-3 shadow-2xl">
                {resume ? (
                  <div className="relative h-[360px] overflow-hidden rounded-2xl bg-white sm:h-[420px]">
                    <iframe
                      src={`${resume.fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                      title="Resume Document Preview"
                      className="pointer-events-none h-full w-full"
                    />
                    <button
                      type="button"
                      onClick={onOpenResume}
                      data-cursor="button"
                      aria-label="Open full-screen resume viewer"
                      className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-void/80 via-transparent to-transparent pb-6 opacity-0 transition duration-300 group-hover:opacity-100"
                    >
                      <span className="cyber-btn-primary px-5 py-2 text-xs">
                        <Eye className="h-3.5 w-3.5" />
                        Inspect Full Screen
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="flex h-72 flex-col items-center justify-center rounded-2xl text-slate-500">
                    <FileText className="h-10 w-10" />
                    <span className="mt-2 text-xs">No resume published yet.</span>
                  </div>
                )}
              </div>
            </SectionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
