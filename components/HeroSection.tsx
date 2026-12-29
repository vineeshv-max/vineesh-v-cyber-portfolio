"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowDownRight,
  Cpu,
  Download,
  Github,
  Linkedin,
  Mail,
  Shield,
  Terminal,
} from "lucide-react";
import type { Profile } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";
import { MagneticButton } from "./MagneticButton";

interface HeroSectionProps {
  profile: Profile;
  onOpenResume: () => void;
}

export function HeroSection({ profile, onOpenResume }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const roles = profile.roles.length
    ? profile.roles
    : ["Cybersecurity Enthusiast", "Full Stack Developer"];

  // Subtle 3D portrait parallax following mouse
  const [photoSheen, setPhotoSheen] = useState({ x: 50, y: 35, opacity: 0 });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 120, damping: 24 });
  const smy = useSpring(my, { stiffness: 120, damping: 24 });
  const rotateY = useTransform(smx, [-0.5, 0.5], [-6, 6]);
  const rotateX = useTransform(smy, [-0.5, 0.5], [5, -5]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [roles.length]);

  const handleHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const githubUrl = safeExternalUrl(profile.socialLinks.github);
  const linkedinUrl = safeExternalUrl(profile.socialLinks.linkedin);

  return (
    <section
      id="top"
      onMouseMove={handleHeroMove}
      onMouseLeave={handleHeroLeave}
      className="relative flex min-h-[100svh] flex-col justify-center overflow-x-clip px-4 pb-16 pt-28 sm:px-6 lg:px-8 lg:pt-32"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* LEFT — Oversized Editorial Identity */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.28em] text-cyan-300/90"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
            CYBERSECURITY <span className="text-slate-600">|</span> SOFTWARE DEVELOPMENT
          </motion.div>

          {/* Oversized masked headline */}
          <div className="mt-6 overflow-hidden">
            <motion.h1
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(3.3rem,8.4vw,6.8rem)] font-bold leading-[0.94] tracking-[-0.04em]"
            >
              <span className="cyber-heading-gradient">{profile.fullName}</span>
            </motion.h1>
          </div>

          {/* Animated Role Ribbon */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.32 }}
            className="mt-6 flex items-center gap-3"
          >
            <span className="h-[1px] w-10 bg-gradient-to-r from-cyan-400 to-violet-400" />
            <div className="relative h-7 flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={roles[roleIndex]}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 left-0 flex items-center font-mono text-xs font-medium uppercase tracking-[0.22em] text-sky-200/90 sm:text-sm"
                >
                  {roles[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.4 }}
            className="mt-5 max-w-xl text-sm leading-7 text-slate-300/85 sm:text-[15.5px]"
          >
            {profile.shortIntro}
          </motion.p>

          {/* Magnetic CTA Group */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.5 }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton>
              <a
                href="#projects"
                data-cursor="button"
                className="cyber-btn-primary px-7 py-3.5 text-sm"
              >
                Explore Projects
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </MagneticButton>

            <MagneticButton>
              <a
                href="/api/resume/download"
                data-cursor="button"
                className="cyber-btn-secondary px-6 py-3.5 text-sm"
              >
                <Download className="h-4 w-4 text-cyan-300" />
                Download Resume
              </a>
            </MagneticButton>

            <button
              type="button"
              onClick={onOpenResume}
              data-cursor="link"
              className="px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] text-slate-400 transition hover:text-cyan-200"
            >
              Preview PDF →
            </button>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.62 }}
            className="mt-10 flex items-center gap-3"
          >
            <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500">
              Connect
            </span>
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                aria-label="GitHub"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-cyan-300/50 hover:bg-cyan-400/10 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.28)]"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                aria-label="LinkedIn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-cyan-300/50 hover:bg-cyan-400/10 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.28)]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              data-cursor="link"
              aria-label="Email"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-white hover:shadow-[0_0_20px_rgba(124,58,237,0.28)]"
            >
              <Mail className="h-4 w-4" />
            </a>
          </motion.div>
        </div>

        {/* RIGHT — Cinematic 3D Portrait Composition with Scanning Rings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto flex w-full max-w-[390px] items-center justify-center lg:col-span-5 lg:max-w-[440px]"
        >
          {/* Atmospheric Blue + Violet Halo */}
          <div
            aria-hidden="true"
            className="absolute -inset-10 rounded-full bg-gradient-to-tr from-blue-600/26 via-cyan-400/14 to-violet-600/22 blur-3xl"
          />

          {/* Animated Circular Scanning Rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-7 animate-radar-spin rounded-full border border-dashed border-cyan-300/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 animate-radar-reverse rounded-full border border-white/[0.05]"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]" />
          </div>

          {/* 3D Depth Glass Portrait Frame */}
          <motion.div
            style={{ rotateX, rotateY, transformPerspective: 1200 }}
            className="relative w-full will-change-transform"
          >
            <div
              onMouseMove={(e) => {
                if (window.matchMedia("(pointer: coarse)").matches) return;
                const r = e.currentTarget.getBoundingClientRect();
                setPhotoSheen({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                  opacity: 1,
                });
              }}
              onMouseLeave={() => setPhotoSheen((s) => ({ ...s, opacity: 0 }))}
              className="noir-panel relative overflow-hidden rounded-[2.2rem] border-white/15 p-2.5 shadow-glow-strong"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-[1.7rem] bg-noir-950">
                <img
                  src={profile.heroPhotoUrl}
                  alt={`${profile.fullName} — Professional Portrait`}
                  className="h-full w-full object-cover object-top"
                />
                {/* Cursor-tracked soft holographic glass light reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: photoSheen.opacity,
                    background: `radial-gradient(360px circle at ${photoSheen.x}% ${photoSheen.y}%, rgba(0, 229, 255, 0.22), rgba(117, 69, 255, 0.08) 34%, transparent 66%)`,
                    mixBlendMode: "screen",
                  }}
                />
                {/* Cinematic edge light blend (preserves authentic face clarity) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/90 via-transparent to-blue-950/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_68px_rgba(2,4,10,0.68)]"
                />

                {/* Minimal bottom signature strip */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl border border-white/10 bg-void/70 px-4 py-3 backdrop-blur-xl">
                  <div>
                    <div className="font-display text-xs font-semibold tracking-wider text-white">
                      {profile.fullName}
                    </div>
                    <div className="font-mono text-[10px] tracking-wider text-cyan-300/90">
                      B.E. CSE · CYBER SECURITY
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-widest text-emerald-300">
                    2025–29
                  </span>
                </div>
              </div>
            </div>

            {/* Subtle Floating Minimal Cyber Symbols */}
            <div
              aria-hidden="true"
              className="animate-float-slow noir-panel absolute -left-5 top-12 hidden rounded-2xl p-3 text-cyan-300 sm:flex"
            >
              <Shield className="h-4 w-4" />
            </div>
            <div
              aria-hidden="true"
              className="animate-float-slow noir-panel absolute -right-5 top-1/3 hidden rounded-2xl p-3 text-violet-300 sm:flex"
              style={{ animationDelay: "-2.5s" }}
            >
              <Cpu className="h-4 w-4" />
            </div>
            <div
              aria-hidden="true"
              className="animate-float-slow noir-panel absolute -right-3 bottom-24 hidden rounded-2xl p-3 text-sky-300 sm:flex"
              style={{ animationDelay: "-5s" }}
            >
              <Terminal className="h-4 w-4" />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator at bottom */}
      <motion.a
        href="#about"
        aria-label="Scroll to About section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8 }}
        className="mx-auto mt-14 flex flex-col items-center gap-2 text-slate-500 transition hover:text-cyan-300 lg:mt-16"
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.32em]">Scroll</span>
        <div className="relative flex h-9 w-5 justify-center rounded-full border border-white/15 pt-1.5">
          <span className="animate-scroll-drop h-2 w-1 rounded-full bg-cyan-300" />
        </div>
      </motion.a>
    </section>
  );
}
