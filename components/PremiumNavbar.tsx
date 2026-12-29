"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileText, Lock, Menu, X } from "lucide-react";

interface PremiumNavbarProps {
  onOpenResume?: () => void;
}

const SECTION_LINKS = [
  { id: "about", label: "About", href: "#about" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "timeline", label: "Career", href: "#timeline" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "certificates", label: "Vault", href: "#certificates" },
  { id: "resume", label: "Resume", href: "#resume" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export function BrandMark() {
  return (
    <span className="inline-flex items-baseline font-display text-lg font-bold tracking-tight text-white">
      V
      <span className="bg-gradient-to-tr from-cyan-300 to-violet-400 bg-clip-text text-xl text-transparent">
        /
      </span>
    </span>
  );
}

export function PremiumNavbar({ onOpenResume }: PremiumNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("about");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const elements = SECTION_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] }
    );

    elements.forEach((el) => obs.observe(el));
    observers.push(obs);
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-4 sm:px-6">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 transition-all duration-500 sm:px-5 ${
          scrolled
            ? "border border-white/10 bg-noir-950/75 py-2.5 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.92)] backdrop-blur-2xl"
            : "border border-transparent bg-transparent py-3"
        }`}
      >
        {/* Minimal V/ Brand Mark */}
        <a
          href="#top"
          data-cursor="link"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition group-hover:border-cyan-300/45 group-hover:shadow-[0_0_20px_rgba(34,211,238,0.22)]">
            <BrandMark />
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300 transition group-hover:text-white sm:inline">
            Vineesh V
          </span>
        </a>

        {/* Floating Desktop Navigation with Active Section Pill */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-xl lg:flex"
        >
          {SECTION_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                data-cursor="link"
                className={`group relative overflow-hidden rounded-full px-3.5 py-1.5 text-[12px] font-medium tracking-wide transition ${
                  isActive ? "text-white" : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full border border-cyan-300/30 bg-gradient-to-r from-cyan-400/15 to-violet-500/15 shadow-[0_0_16px_rgba(34,211,238,0.18)]"
                  />
                )}
                {link.label}
                {/* Animated light-sweep underline on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </a>
            );
          })}
          <Link
            href="/blog"
            data-cursor="link"
            className="group relative inline-flex items-center gap-1 overflow-hidden rounded-full px-3.5 py-1.5 text-[12px] font-medium text-cyan-200 transition hover:bg-cyan-400/10 hover:text-white"
          >
            Blog
            <ArrowUpRight className="h-3 w-3" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 transition-transform duration-300 ease-out group-hover:scale-x-100"
            />
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {onOpenResume && (
            <button
              type="button"
              onClick={onOpenResume}
              data-cursor="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-400/20 hover:shadow-[0_0_22px_rgba(34,211,238,0.28)]"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
            </button>
          )}
          <Link
            href="/admin"
            data-cursor="button"
            aria-label="Admin Dashboard"
            title="Admin Dashboard"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-cyan-300/45 hover:text-cyan-200"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-noir-900/75 text-slate-100 backdrop-blur-xl lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-3 max-w-md overflow-hidden rounded-3xl border border-white/10 bg-noir-950/95 p-5 shadow-2xl backdrop-blur-2xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {SECTION_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                    activeId === link.id
                      ? "bg-cyan-400/12 text-cyan-200"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/blog"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-medium text-cyan-200 hover:bg-cyan-400/10"
              >
                Blog — Cyber AI Tools Hub
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
                {onOpenResume && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenResume();
                    }}
                    className="cyber-btn-primary flex-1 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Resume
                  </button>
                )}
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="cyber-btn-secondary text-xs"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Admin
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
