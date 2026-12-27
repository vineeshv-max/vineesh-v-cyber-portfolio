"use client";

import Link from "next/link";
import { Github, Linkedin, Lock, Mail } from "lucide-react";
import type { Profile } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";
import { BrandMark } from "./PremiumNavbar";

interface FooterProps {
  profile: Profile;
}

export function Footer({ profile }: FooterProps) {
  const githubUrl = safeExternalUrl(profile.socialLinks.github);
  const linkedinUrl = safeExternalUrl(profile.socialLinks.linkedin);

  return (
    <footer className="border-t border-white/[0.08] bg-noir-950/80 py-12 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
            <BrandMark />
          </span>
          <div>
            <div className="font-display text-sm font-bold tracking-[0.16em] text-white">
              {profile.fullName}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Cybersecurity · Software Development · AI
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
          <a href="#about" data-cursor="link" className="transition hover:text-cyan-200">
            About
          </a>
          <a href="#projects" data-cursor="link" className="transition hover:text-cyan-200">
            Projects
          </a>
          <Link href="/blog" data-cursor="link" className="transition hover:text-cyan-200">
            Blog
          </Link>
          <a href="#certificates" data-cursor="link" className="transition hover:text-cyan-200">
            Vault
          </a>
          <Link
            href="/admin"
            data-cursor="link"
            className="inline-flex items-center gap-1.5 text-cyan-300/90 transition hover:text-white"
          >
            <Lock className="h-3 w-3" />
            Admin
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={`mailto:${profile.email}`}
            aria-label="Email"
            data-cursor="link"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-cyan-300/45 hover:text-cyan-200"
          >
            <Mail className="h-4 w-4" />
          </a>
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              data-cursor="link"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-cyan-300/45 hover:text-cyan-200"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              data-cursor="link"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-cyan-300/45 hover:text-cyan-200"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl px-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-slate-600 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} {profile.fullName} · B.E. CSE Cyber Security
      </div>
    </footer>
  );
}
