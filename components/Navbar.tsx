"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Lock, FileText } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface NavbarProps {
  onOpenResume?: () => void;
  activeSection?: string;
}

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Timeline", href: "#timeline" },
  { label: "Projects", href: "#projects" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

export function CyberLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]"
    >
      <defs>
        <linearGradient id="navShieldGrad" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <path
        d="M32 5L53 14V30.8C53 44 44 54.4 32 59C20 54.4 11 44 11 30.8V14L32 5Z"
        stroke="url(#navShieldGrad)"
        strokeWidth="3"
        fill="rgba(7, 17, 38, 0.85)"
      />
      <path
        d="M21 21L32 43L43 21"
        stroke="#f8fafc"
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 21L32 33L38 21"
        stroke="#22d3ee"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="48.5" r="2" fill="#22d3ee" />
    </svg>
  );
}

export function Navbar({ onOpenResume }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-sky-400/15 bg-void/80 py-3 backdrop-blur-xl shadow-[0_12px_40px_-20px_rgba(0,0,0,0.9)]"
          : "bg-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          data-cursor="link"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <CyberLogo size={34} />
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-[0.14em] text-white group-hover:text-cyan-300 transition-colors">
              VINEESH V
            </div>
            <div className="font-mono text-[10px] tracking-[0.18em] text-sky-400/80 uppercase">
              Cyber Security
            </div>
          </div>
        </a>

        <nav className="hidden items-center gap-1 rounded-full border border-sky-400/15 bg-navy-900/55 px-2 py-1.5 backdrop-blur-lg md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              data-cursor="link"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {onOpenResume && (
            <button
              type="button"
              onClick={onOpenResume}
              data-cursor="button"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition hover:border-cyan-300/60 hover:bg-cyan-400/20"
            >
              <FileText className="h-3.5 w-3.5" />
              Resume
            </button>
          )}
          <Link
            href="/admin"
            data-cursor="button"
            aria-label="Admin Dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/20 bg-navy-900/70 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
            title="Admin Dashboard"
          >
            <Lock className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-navy-900/70 text-slate-200 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-4 mt-3 overflow-hidden rounded-2xl border border-sky-400/20 bg-navy-950/95 p-4 backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-cyan-400/10 hover:text-cyan-300"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 flex gap-2 border-t border-sky-400/15 pt-3">
                {onOpenResume && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenResume();
                    }}
                    className="cyber-btn-primary flex-1 text-xs"
                  >
                    <FileText className="h-4 w-4" />
                    View Resume
                  </button>
                )}
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="cyber-btn-secondary text-xs"
                >
                  <Lock className="h-4 w-4" />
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
