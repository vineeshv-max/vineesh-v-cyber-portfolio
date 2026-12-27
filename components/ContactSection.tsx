"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import type { Profile } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";
import { MagneticButton } from "./MagneticButton";
import { SectionReveal, TextReveal } from "./SectionReveal";

interface ContactSectionProps {
  profile: Profile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const githubUrl = safeExternalUrl(profile.socialLinks.github);
  const linkedinUrl = safeExternalUrl(profile.socialLinks.linkedin);
  const telHref = `tel:${profile.phone.replace(/[^\d+]/g, "")}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFeedback({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (subject.trim().length < 3) {
      setFeedback({ type: "error", text: "Please enter a brief subject." });
      return;
    }
    if (message.trim().length < 10) {
      setFeedback({ type: "error", text: "Message should be at least 10 characters long." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: json.error || "Could not send message." });
      } else {
        setFeedback({
          type: "success",
          text: "Message transmitted securely! I will review it in my dashboard and reply shortly.",
        });
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setFeedback({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-36">
      {/* Dramatic Atmospheric Closing Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_at_bottom,rgba(34,211,238,0.14),rgba(37,99,235,0.08)_38%,rgba(124,58,237,0.06)_60%,transparent_80%)]"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <span className="section-eyebrow">08 · Initiate Contact</span>
          <TextReveal className="mt-5 font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            <span className="cyber-heading-gradient">
              LET&apos;S BUILD SOMETHING EXTRAORDINARY.
            </span>
          </TextReveal>
          <SectionReveal delay={0.12}>
            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300/85 sm:text-base">
              Available for cybersecurity internships, full-stack web engineering collaborations, and applied AI projects.
            </p>
          </SectionReveal>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Direct Verified Channels */}
          <SectionReveal delay={0.1} className="space-y-4 lg:col-span-5">
            <a
              href={`mailto:${profile.email}`}
              data-cursor="link"
              className="noir-panel cyber-glass-hover flex items-center gap-4 rounded-2xl p-5"
            >
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
                <Mail className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                  Email
                </div>
                <div className="truncate text-sm font-semibold text-white">
                  {profile.email}
                </div>
              </div>
            </a>

            <a
              href={telHref}
              data-cursor="link"
              className="noir-panel cyber-glass-hover flex items-center gap-4 rounded-2xl p-5"
            >
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sky-300/25 bg-sky-400/10 text-sky-300">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                  Phone
                </div>
                <div className="font-mono text-sm font-semibold text-white">
                  {profile.phone}
                </div>
              </div>
            </a>

            <div className="noir-panel flex items-center gap-4 rounded-2xl p-5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-300/25 bg-violet-500/10 text-violet-300">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                  Location
                </div>
                <div className="text-sm font-semibold text-white">
                  {profile.location}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  className="noir-panel cyber-glass-hover flex items-center justify-center gap-2 rounded-2xl p-4 text-sm font-semibold text-slate-100 hover:text-cyan-200"
                >
                  <Linkedin className="h-4 w-4 text-cyan-300" />
                  LinkedIn
                </a>
              )}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="link"
                  className="noir-panel cyber-glass-hover flex items-center justify-center gap-2 rounded-2xl p-4 text-sm font-semibold text-slate-100 hover:text-cyan-200"
                >
                  <Github className="h-4 w-4 text-cyan-300" />
                  GitHub
                </a>
              )}
            </div>
          </SectionReveal>

          {/* Luxury Glass Contact Form */}
          <SectionReveal delay={0.16} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="noir-panel rounded-[2rem] p-7 sm:p-10"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="cyber-input"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="cyber-input"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship inquiry / Collaboration"
                  className="cyber-input"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="mb-2 block font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project or opportunity..."
                  className="cyber-input resize-none"
                />
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`mt-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium ${
                    feedback.type === "success"
                      ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-200"
                      : "border-rose-400/35 bg-rose-400/10 text-rose-200"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  {feedback.text}
                </div>
              )}

              <div className="mt-7">
                <MagneticButton>
                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor="button"
                    className="cyber-btn-primary px-8 py-3.5"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Transmitting..." : "Send Message"}
                  </button>
                </MagneticButton>
              </div>
            </form>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
