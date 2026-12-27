"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { CERTIFICATE_CATEGORIES } from "@/lib/constants";
import type { Certificate, CertificateCategory } from "@/lib/types";
import { safeExternalUrl } from "@/lib/utils";
import { SectionReveal, TextReveal } from "./SectionReveal";
import { TiltCard } from "./TiltCard";

interface CertificateVaultProps {
  certificates: Certificate[];
}

export function CertificateVault({ certificates }: CertificateVaultProps) {
  const [selectedCategory, setSelectedCategory] = useState<CertificateCategory | "All">("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCert(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!activeCert) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeCert]);

  const availableYears = useMemo(
    () => Array.from(new Set(certificates.map((c) => c.year))).sort((a, b) => b - a),
    [certificates]
  );

  const availableCategories = useMemo(
    () => CERTIFICATE_CATEGORIES.filter((cat) => certificates.some((c) => c.category === cat)),
    [certificates]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return certificates.filter((cert) => {
      if (selectedCategory !== "All" && cert.category !== selectedCategory) return false;
      if (selectedYear !== "All" && String(cert.year) !== selectedYear) return false;
      if (q) {
        const hay = `${cert.title} ${cert.issuingOrganization} ${cert.category} ${cert.credentialId ?? ""} ${cert.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [certificates, selectedCategory, selectedYear, searchQuery]);

  return (
    <section id="certificates" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="section-eyebrow">06 · Digital Achievement Vault</span>
            <TextReveal className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
              Certificate <span className="cyber-heading-silver">Vault</span>
            </TextReveal>
            <SectionReveal delay={0.1}>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
                Each credential is individually verified against its original file and housed in a floating glass panel. Click any certificate for full cinematic inspection.
              </p>
            </SectionReveal>
          </div>
          <SectionReveal delay={0.12}>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-300/25 bg-cyan-400/[0.08] px-4 py-2 font-mono text-xs text-cyan-200 backdrop-blur-xl">
              <ShieldCheck className="h-4 w-4" />
              {certificates.length} Verified Credentials
            </div>
          </SectionReveal>
        </div>

        {/* Luxury Filter Console */}
        <SectionReveal delay={0.1} className="noir-panel mt-10 space-y-4 rounded-3xl p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, issuer, skill, or credential ID..."
                className="cyber-input rounded-full pl-11"
              />
            </div>

            <div className="relative sm:w-44">
              <Calendar className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Filter certificates by year"
                className="cyber-input appearance-none rounded-full pl-11 pr-8"
              >
                <option value="All">All Years</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
              <Filter className="h-3 w-3" />
              Filter
            </span>
            <button
              type="button"
              data-cursor="button"
              onClick={() => setSelectedCategory("All")}
              className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                selectedCategory === "All"
                  ? "border-cyan-300/60 bg-cyan-400/15 text-white shadow-[0_0_18px_rgba(34,211,238,0.16)]"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-slate-100"
              }`}
            >
              All ({certificates.length})
            </button>
            {availableCategories.map((cat) => {
              const count = certificates.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  data-cursor="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? "border-cyan-300/60 bg-cyan-400/15 text-white shadow-[0_0_18px_rgba(34,211,238,0.16)]"
                      : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-slate-100"
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </SectionReveal>

        {/* Luxury Equal-Dimension Floating Vault Grid (3 desktop / 2 tablet / 1 mobile) */}
        {filtered.length === 0 ? (
          <div className="noir-panel mt-10 rounded-3xl p-12 text-center">
            <Award className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm text-slate-300">
              No certificates match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedYear("All");
                setSearchQuery("");
              }}
              className="cyber-btn-secondary mt-5 text-xs"
            >
              Reset Vault Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cert, idx) => {
              const verifyUrl = safeExternalUrl(cert.verificationUrl);
              const isPdf = cert.fileMimeType === "application/pdf";

              return (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.55, delay: (idx % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <TiltCard
                    cursorMode="certificate"
                    maxTilt={5.5}
                    className="h-full rounded-[1.85rem]"
                  >
                    <article className="noir-panel cyber-glass-hover group flex h-full flex-col overflow-hidden rounded-[1.85rem]">
                      {/* Equal-Aspect Preview Frame */}
                      <button
                        type="button"
                        onClick={() => setActiveCert(cert)}
                        aria-label={`Inspect ${cert.title}`}
                        className="relative aspect-[16/11] w-full overflow-hidden border-b border-white/[0.08] bg-noir-950/90 p-3 text-left focus:outline-none"
                      >
                        {isPdf ? (
                          <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-cyan-300/20 bg-noir-900/70">
                            <FileText className="h-11 w-11 text-cyan-300" />
                            <span className="mt-2 font-mono text-[10px] uppercase tracking-widest text-sky-200">
                              PDF Credential
                            </span>
                          </div>
                        ) : (
                          <img
                            src={cert.fileUrl}
                            alt={cert.title}
                            loading="lazy"
                            className="h-full w-full rounded-2xl bg-white/95 object-contain transition duration-500 group-hover:scale-[1.03]"
                          />
                        )}

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent opacity-0 group-hover:animate-scan-line group-hover:opacity-90"
                        />

                        <span className="absolute left-5 top-5 rounded-full border border-cyan-300/35 bg-void/85 px-2.5 py-1 font-mono text-[10px] font-medium text-cyan-200 backdrop-blur-md">
                          {cert.category}
                        </span>

                        {verifyUrl && (
                          <span className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-void/85 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                            <BadgeCheck className="h-3 w-3" />
                            Verified
                          </span>
                        )}
                      </button>

                      {/* Consistent Card Body */}
                      <div className="relative z-20 flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                          <span className="text-cyan-300/90">{cert.issueDate}</span>
                          {cert.needsReview && (
                            <span className="rounded-full border border-amber-300/35 bg-amber-400/10 px-2 py-0.5 text-[9px] text-amber-200">
                              Review
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 line-clamp-2 min-h-[3.1rem] font-display text-[17px] font-bold leading-snug text-white transition group-hover:text-cyan-200">
                          {cert.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 min-h-[2.3rem] text-xs leading-relaxed text-slate-400">
                          {cert.issuingOrganization}
                        </p>

                        {cert.credentialId ? (
                          <div className="mt-3 truncate rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 font-mono text-[10px] text-slate-400">
                            ID · <span className="text-cyan-200">{cert.credentialId}</span>
                          </div>
                        ) : (
                          <div className="mt-3 h-[28px]" />
                        )}

                        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-4">
                          <button
                            type="button"
                            data-cursor="button"
                            onClick={() => setActiveCert(cert)}
                            className="cyber-btn-primary flex-1 px-4 py-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Inspect
                          </button>
                          <a
                            href={cert.fileUrl}
                            download={cert.originalFileName || cert.id}
                            data-cursor="button"
                            aria-label={`Download ${cert.title}`}
                            title="Download Certificate"
                            className="cyber-btn-secondary px-3 py-2 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          {verifyUrl && (
                            <a
                              href={verifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="link"
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-400/20"
                              title="Verify Credential"
                            >
                              Verify
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cinematic Full-Screen Preview Modal */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeCert.title}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-void/92 p-3 backdrop-blur-2xl sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="noir-panel flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] border-cyan-300/30 shadow-glow-strong"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
                <div>
                  <span className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-cyan-200">
                    {activeCert.category}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-white sm:text-2xl">
                    {activeCert.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  data-cursor="button"
                  aria-label="Close modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-300 transition hover:border-cyan-300/50 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
                <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-noir-950 p-3 lg:col-span-8">
                  {activeCert.fileMimeType === "application/pdf" ? (
                    <iframe
                      src={activeCert.fileUrl}
                      title={activeCert.title}
                      className="h-[60vh] w-full rounded-xl bg-white"
                    />
                  ) : (
                    <img
                      src={activeCert.fileUrl}
                      alt={activeCert.title}
                      className="max-h-[64vh] w-auto rounded-xl object-contain"
                    />
                  )}
                </div>

                <div className="flex flex-col gap-4 lg:col-span-4">
                  <div className="space-y-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 text-xs">
                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                        Recipient
                      </div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {activeCert.recipientName}
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                        Issuing Organization
                      </div>
                      <div className="mt-1 text-sm text-slate-200">
                        {activeCert.issuingOrganization}
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                        Issue Date
                      </div>
                      <div className="mt-1 font-mono text-sm text-cyan-200">
                        {activeCert.issueDate}
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                        Credential Type
                      </div>
                      <div className="mt-1 text-slate-200">{activeCert.certificateType}</div>
                    </div>
                    {activeCert.credentialId && (
                      <div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                          Credential / Roll / Blockchain ID
                        </div>
                        <div className="mt-1 break-all font-mono text-cyan-300">
                          {activeCert.credentialId}
                        </div>
                      </div>
                    )}
                    {activeCert.scoreOrDetails && (
                      <div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                          Details
                        </div>
                        <div className="mt-1 leading-relaxed text-slate-300">
                          {activeCert.scoreOrDetails}
                        </div>
                      </div>
                    )}
                    {activeCert.skills.length > 0 && (
                      <div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-slate-500">
                          Skills
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {activeCert.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-auto flex flex-col gap-2.5">
                    <a
                      href={activeCert.fileUrl}
                      download={activeCert.originalFileName || activeCert.id}
                      data-cursor="button"
                      className="cyber-btn-primary w-full"
                    >
                      <Download className="h-4 w-4" />
                      Download Original
                    </a>
                    {safeExternalUrl(activeCert.verificationUrl) && (
                      <a
                        href={safeExternalUrl(activeCert.verificationUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="link"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/20"
                      >
                        <BadgeCheck className="h-4 w-4" />
                        Verify Credential
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveCert(null)}
                      data-cursor="button"
                      className="cyber-btn-secondary w-full"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
