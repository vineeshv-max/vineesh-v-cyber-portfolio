"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import type { ResumeFile } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  resume: ResumeFile | null;
}

export function ResumeModal({ open, onClose, resume }: ResumeModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-void/90 p-3 backdrop-blur-xl sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Resume Preview"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="cyber-glass flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-cyan-400/35 shadow-glow-strong"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {resume?.originalFileName || "VINEESH V — Resume.pdf"}
                  </h3>
                  {resume && (
                    <p className="font-mono text-[11px] text-sky-300/80">
                      Active Approved Resume · {formatBytes(resume.fileSize)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {resume && (
                  <>
                    <a
                      href={resume.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      className="cyber-btn-secondary px-3 py-2 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Tab
                    </a>
                    <a
                      href="/api/resume/download"
                      data-cursor="button"
                      className="cyber-btn-primary px-4 py-2 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF
                    </a>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  data-cursor="button"
                  aria-label="Close resume preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/25 bg-navy-900/80 text-slate-300 hover:border-cyan-400/60 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-navy-950 p-3 sm:p-4">
              {resume ? (
                <iframe
                  src={`${resume.fileUrl}#toolbar=1&navpanes=0`}
                  title="VINEESH V Resume PDF"
                  className="h-full w-full rounded-2xl border border-sky-400/15 bg-white"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">
                  No resume PDF is currently published.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
