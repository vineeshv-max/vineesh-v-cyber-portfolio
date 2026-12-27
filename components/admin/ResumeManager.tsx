"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import type { ExtractedResumeMetadata, ResumeFile } from "@/lib/types";
import { formatBytes } from "@/lib/utils";

interface ResumeManagerProps {
  resumes: ResumeFile[];
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}

interface PendingResume {
  fileName: string;
  originalFileName: string;
  fileUrl: string;
  fileSize: number;
  extracted: ExtractedResumeMetadata;
}

export function ResumeManager({ resumes, onRefresh, notify }: ResumeManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [pending, setPending] = useState<PendingResume | null>(null);
  const [applyProfile, setApplyProfile] = useState(true);
  const [summaryDraft, setSummaryDraft] = useState("");

  const activeResume = resumes.find((r) => r.isActive) ?? resumes[0] ?? null;

  async function handleUpload(file: File) {
    setAnalyzing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/resume/analyze", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as PendingResume & { error?: string };
      if (!res.ok) {
        notify("error", json.error || "Resume analysis failed.");
        return;
      }
      setPending(json);
      setSummaryDraft(json.extracted.summary || "");
      notify("success", "Resume PDF analyzed! Review extracted details before publishing.");
    } catch {
      notify("error", "Upload failed.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handlePublish() {
    if (!pending) return;
    setPublishing(true);
    try {
      const res = await fetch("/api/admin/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: pending.fileName,
          originalFileName: pending.originalFileName,
          fileUrl: pending.fileUrl,
          fileSize: pending.fileSize,
          extractedSummary: summaryDraft,
          applyProfileUpdates: applyProfile,
          profileUpdates: {
            fullName: pending.extracted.fullName,
            professionalTitle: pending.extracted.professionalTitle,
            email: pending.extracted.email,
            phone: pending.extracted.phone,
            linkedin: pending.extracted.linkedin,
            github: pending.extracted.github,
            shortIntro: summaryDraft || undefined,
            languages: pending.extracted.languages,
          },
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error || "Failed to publish resume.");
        return;
      }
      setPending(null);
      notify("success", "New resume published as active!");
      await onRefresh();
    } catch {
      notify("error", "Network error publishing resume.");
    } finally {
      setPublishing(false);
    }
  }

  async function handleDelete(resume: ResumeFile) {
    if (!window.confirm(`Delete resume version "${resume.originalFileName}"?`)) return;
    const res = await fetch(`/api/admin/resume?id=${encodeURIComponent(resume.id)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify("error", json.error || "Cannot delete resume.");
      return;
    }
    notify("success", "Resume removed.");
    await onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="cyber-glass flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            RESUME MANAGEMENT
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Upload a new resume PDF to replace the active version. The parser extracts contact &amp; summary info so you can review before publishing.
          </p>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUpload(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={analyzing}
            onClick={() => inputRef.current?.click()}
            className="cyber-btn-primary whitespace-nowrap"
          >
            {analyzing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {analyzing ? "Extracting PDF..." : "Upload / Replace Resume PDF"}
          </button>
        </div>
      </div>

      {/* Review Extracted Changes Before Publishing */}
      {pending && (
        <div className="cyber-glass space-y-4 rounded-3xl border-cyan-400/45 p-6">
          <h3 className="font-display text-lg font-bold text-white">
            Review Before Publishing: {pending.originalFileName}
          </h3>
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Detected Name</div>
              <div className="mt-1 text-slate-100">{pending.extracted.fullName || "Not detected"}</div>
            </div>
            <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Email</div>
              <div className="mt-1 text-slate-100">{pending.extracted.email || "Not detected"}</div>
            </div>
            <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Phone</div>
              <div className="mt-1 text-slate-100">{pending.extracted.phone || "Not detected"}</div>
            </div>
            <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">LinkedIn</div>
              <div className="mt-1 truncate text-slate-100">{pending.extracted.linkedin || "Not detected"}</div>
            </div>
            <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">GitHub</div>
              <div className="mt-1 truncate text-slate-100">{pending.extracted.github || "Not detected"}</div>
            </div>
            <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Detected Skills</div>
              <div className="mt-1 text-slate-100">
                {pending.extracted.skills.slice(0, 8).join(", ") || "None auto-matched"}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
              Extracted Summary
            </label>
            <textarea
              rows={3}
              value={summaryDraft}
              onChange={(e) => setSummaryDraft(e.target.value)}
              className="cyber-input"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-200">
            <input
              type="checkbox"
              checked={applyProfile}
              onChange={(e) => setApplyProfile(e.target.checked)}
              className="h-4 w-4 accent-cyan-400"
            />
            Apply detected profile updates (name, contact, social URLs, intro, languages) when publishing
          </label>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublish()}
              className="cyber-btn-primary"
            >
              <CheckCircle2 className="h-4 w-4" />
              {publishing ? "Publishing..." : "Approve & Publish Resume"}
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="cyber-btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Active Resume Live Preview */}
      {activeResume && (
        <div className="cyber-glass overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/15 p-5">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 text-cyan-300" />
              <div>
                <div className="font-display text-base font-bold text-white">
                  {activeResume.originalFileName}
                  <span className="ml-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
                    Active
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  {formatBytes(activeResume.fileSize)} · Uploaded{" "}
                  {new Date(activeResume.uploadedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={activeResume.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cyber-btn-secondary px-3 py-2 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </a>
              <a href="/api/resume/download" className="cyber-btn-primary px-4 py-2 text-xs">
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          </div>
          <div className="h-[460px] bg-navy-950 p-3">
            <iframe
              src={activeResume.fileUrl}
              title="Active Resume Preview"
              className="h-full w-full rounded-2xl bg-white"
            />
          </div>
        </div>
      )}

      {/* Resume Version History */}
      {resumes.length > 1 && (
        <div className="cyber-glass rounded-3xl p-6">
          <h3 className="font-display text-base font-bold text-white">Version History</h3>
          <div className="mt-4 space-y-2.5">
            {resumes.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/15 bg-navy-950/70 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">{r.originalFileName}</span>
                  {r.isActive && (
                    <span className="ml-2 font-mono text-[10px] text-emerald-300">ACTIVE</span>
                  )}
                  <div className="font-mono text-[10px] text-slate-400">
                    {formatBytes(r.fileSize)} · {new Date(r.uploadedAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={r.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cyber-btn-secondary px-3 py-1.5 text-xs"
                  >
                    Preview
                  </a>
                  {!r.isActive && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(r)}
                      className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
