"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { CERTIFICATE_CATEGORIES } from "@/lib/constants";
import type {
  Certificate,
  CertificateCategory,
  ExtractedCertificateMetadata,
} from "@/lib/types";
import { extractYear, safeExternalUrl } from "@/lib/utils";

interface CertificateManagerProps {
  certificates: Certificate[];
  onRefresh: () => Promise<void>;
  notify: (type: "success" | "error", text: string) => void;
}

interface CertFormState {
  id?: string;
  title: string;
  recipientName: string;
  issuingOrganization: string;
  issueDate: string;
  year: number;
  category: CertificateCategory;
  certificateType: string;
  credentialId: string;
  verificationUrl: string;
  skillsText: string;
  fileUrl: string;
  fileMimeType: string;
  originalFileName: string;
  scoreOrDetails: string;
  needsReview: boolean;
  reviewNotes: string;
}

function certToForm(cert: Certificate): CertFormState {
  return {
    id: cert.id,
    title: cert.title,
    recipientName: cert.recipientName,
    issuingOrganization: cert.issuingOrganization,
    issueDate: cert.issueDate,
    year: cert.year,
    category: cert.category,
    certificateType: cert.certificateType,
    credentialId: cert.credentialId ?? "",
    verificationUrl: cert.verificationUrl ?? "",
    skillsText: cert.skills.join(", "),
    fileUrl: cert.fileUrl,
    fileMimeType: cert.fileMimeType,
    originalFileName: cert.originalFileName,
    scoreOrDetails: cert.scoreOrDetails ?? "",
    needsReview: cert.needsReview,
    reviewNotes: cert.reviewNotes ?? "",
  };
}

export function CertificateManager({
  certificates,
  onRefresh,
  notify,
}: CertificateManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CertFormState | null>(null);
  const [rawPreview, setRawPreview] = useState<string | null>(null);

  async function handleAnalyzeFile(file: File, isReplacing = false) {
    setAnalyzing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/certificates/analyze", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        error?: string;
        fileUrl: string;
        originalFileName: string;
        fileMimeType: string;
        extracted: ExtractedCertificateMetadata;
      };
      if (!res.ok) {
        notify("error", json.error || "Failed to analyze certificate.");
        return;
      }

      if (isReplacing && form) {
        setForm({
          ...form,
          fileUrl: json.fileUrl,
          fileMimeType: json.fileMimeType,
          originalFileName: json.originalFileName,
          verificationUrl: form.verificationUrl || json.extracted.verificationUrl || "",
          credentialId: form.credentialId || json.extracted.credentialId || "",
        });
        notify("success", "Replacement file uploaded. Click Save Changes to apply.");
      } else {
        const ext = json.extracted;
        setRawPreview(ext.rawTextPreview ?? null);
        setForm({
          title: ext.title,
          recipientName: ext.recipientName,
          issuingOrganization: ext.issuingOrganization,
          issueDate: ext.issueDate,
          year: ext.year,
          category: ext.category,
          certificateType: ext.certificateType,
          credentialId: ext.credentialId ?? "",
          verificationUrl: ext.verificationUrl ?? "",
          skillsText: ext.skills.join(", "),
          fileUrl: json.fileUrl,
          fileMimeType: json.fileMimeType,
          originalFileName: json.originalFileName,
          scoreOrDetails: "",
          needsReview: ext.needsReview,
          reviewNotes: ext.reviewNotes,
        });
        notify("success", "Certificate analyzed! Review the extracted metadata and confirm to publish.");
      }
    } catch {
      notify("error", "Upload failed due to a network error.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const payload = {
        id: form.id,
        title: form.title,
        recipientName: form.recipientName,
        issuingOrganization: form.issuingOrganization,
        issueDate: form.issueDate,
        year: Number(form.year) || extractYear(form.issueDate),
        category: form.category,
        certificateType: form.certificateType,
        credentialId: form.credentialId,
        verificationUrl: form.verificationUrl,
        skills: form.skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        fileUrl: form.fileUrl,
        fileMimeType: form.fileMimeType,
        originalFileName: form.originalFileName,
        scoreOrDetails: form.scoreOrDetails,
        needsReview: form.needsReview,
        reviewNotes: form.reviewNotes,
      };

      const res = await fetch("/api/admin/certificates", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error || "Could not save certificate.");
        return;
      }
      notify("success", form.id ? "Certificate updated." : "Certificate published to Certificate Vault!");
      setForm(null);
      setRawPreview(null);
      await onRefresh();
    } catch {
      notify("error", "Network error while saving certificate.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cert: Certificate) {
    if (!window.confirm(`Delete certificate "${cert.title}" permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/certificates?id=${encodeURIComponent(cert.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Failed to delete certificate.");
        return;
      }
      notify("success", "Certificate deleted.");
      await onRefresh();
    } catch {
      notify("error", "Network error while deleting certificate.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="cyber-glass flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            MY CERTIFICATE MANAGER
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Upload a PDF, PNG, or JPG certificate. The analyzer extracts PDF text &amp; QR verification URLs, suggests a category, and lets you confirm before publishing.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleAnalyzeFile(file, false);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={analyzing}
            onClick={() => fileInputRef.current?.click()}
            className="cyber-btn-primary whitespace-nowrap"
          >
            {analyzing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {analyzing ? "Analyzing..." : "Upload & Analyze Certificate"}
          </button>
        </div>
      </div>

      {/* Review / Edit Form Panel */}
      {form && (
        <form
          onSubmit={handleSave}
          className="cyber-glass space-y-5 rounded-3xl border-cyan-400/40 p-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-sky-400/15 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {form.id ? "Edit Certificate" : "Review Extracted Certificate"}
              </h3>
              <p className="mt-0.5 text-xs text-cyan-300">
                {form.needsReview
                  ? form.reviewNotes || "Some fields need manual verification."
                  : "Verify all details match the original file before saving."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setForm(null);
                setRawPreview(null);
              }}
              className="rounded-lg border border-sky-400/20 p-1.5 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Live Preview */}
            <div className="space-y-3 lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-sky-400/20 bg-navy-950 p-2">
                {form.fileMimeType === "application/pdf" ? (
                  <div className="flex h-56 flex-col items-center justify-center rounded-xl bg-navy-900">
                    <FileText className="h-10 w-10 text-cyan-300" />
                    <span className="mt-2 px-3 text-center font-mono text-[11px] text-slate-300">
                      {form.originalFileName}
                    </span>
                  </div>
                ) : (
                  <img
                    src={form.fileUrl}
                    alt="Certificate preview"
                    className="max-h-64 w-full rounded-xl bg-white object-contain"
                  />
                )}
              </div>

              <input
                ref={replaceInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleAnalyzeFile(f, true);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={analyzing}
                onClick={() => replaceInputRef.current?.click()}
                className="cyber-btn-secondary w-full text-xs"
              >
                <Upload className="h-3.5 w-3.5" />
                Replace Certificate File
              </button>

              {rawPreview && (
                <div className="rounded-xl border border-sky-400/15 bg-navy-950/75 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Extracted Text Preview
                  </div>
                  <pre className="mt-1.5 max-h-28 overflow-y-auto whitespace-pre-wrap font-mono text-[10px] text-slate-300">
                    {rawPreview}
                  </pre>
                </div>
              )}
            </div>

            {/* Editable Metadata Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Certificate Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="cyber-input"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Recipient Name *
                </label>
                <input
                  required
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  className="cyber-input"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Issuing Organization *
                </label>
                <input
                  required
                  value={form.issuingOrganization}
                  onChange={(e) => setForm({ ...form, issuingOrganization: e.target.value })}
                  className="cyber-input"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Issue Date *
                </label>
                <input
                  required
                  value={form.issueDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      issueDate: e.target.value,
                      year: extractYear(e.target.value),
                    })
                  }
                  placeholder="e.g. 14 Nov 2025"
                  className="cyber-input"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as CertificateCategory })
                  }
                  className="cyber-input"
                >
                  {CERTIFICATE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Certificate Type *
                </label>
                <input
                  required
                  value={form.certificateType}
                  onChange={(e) => setForm({ ...form, certificateType: e.target.value })}
                  className="cyber-input"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Credential / Roll / Student ID
                </label>
                <input
                  value={form.credentialId}
                  onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
                  placeholder="Optional"
                  className="cyber-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Verification URL (leave blank if none)
                </label>
                <input
                  type="url"
                  value={form.verificationUrl}
                  onChange={(e) => setForm({ ...form, verificationUrl: e.target.value })}
                  placeholder="https://..."
                  className="cyber-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Skills (comma-separated)
                </label>
                <input
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  placeholder="Python, Cybersecurity, SQL"
                  className="cyber-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                  Score / Signatories / Extra Details
                </label>
                <input
                  value={form.scoreOrDetails}
                  onChange={(e) => setForm({ ...form, scoreOrDetails: e.target.value })}
                  className="cyber-input"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.needsReview}
                  onChange={(e) => setForm({ ...form, needsReview: e.target.checked })}
                  className="h-4 w-4 accent-cyan-400"
                />
                Flag for manual review
              </label>

              <div className="flex gap-3 pt-2 sm:col-span-2">
                <button type="submit" disabled={saving} className="cyber-btn-primary">
                  <CheckCircle2 className="h-4 w-4" />
                  {saving ? "Saving..." : form.id ? "Save Changes" : "Confirm & Publish Certificate"}
                </button>
                <button
                  type="button"
                  onClick={() => setForm(null)}
                  className="cyber-btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Certificate Table / Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {certificates.map((cert) => {
          const verify = safeExternalUrl(cert.verificationUrl);
          return (
            <div
              key={cert.id}
              className="cyber-glass flex flex-col overflow-hidden rounded-2xl"
            >
              <div className="relative h-36 bg-navy-950 p-2">
                {cert.fileMimeType === "application/pdf" ? (
                  <div className="flex h-full items-center justify-center rounded-xl bg-navy-900">
                    <FileText className="h-8 w-8 text-cyan-300" />
                  </div>
                ) : (
                  <img
                    src={cert.fileUrl}
                    alt={cert.title}
                    className="h-full w-full rounded-xl bg-white object-contain"
                  />
                )}
                <span className="absolute left-3 top-3 rounded-full border border-cyan-400/35 bg-void/85 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                  {cert.category}
                </span>
                {cert.needsReview && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-void/85 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                    <AlertTriangle className="h-3 w-3" />
                    Review
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h4 className="line-clamp-2 font-display text-sm font-bold text-white">
                  {cert.title}
                </h4>
                <p className="mt-1 truncate text-xs text-slate-400">
                  {cert.issuingOrganization}
                </p>
                <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-sky-300">
                  <span>{cert.issueDate}</span>
                  {verify && (
                    <a
                      href={verify}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-300 hover:underline"
                    >
                      <BadgeCheck className="h-3 w-3" />
                      Verify
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>

                <div className="mt-auto flex items-center gap-2 border-t border-sky-400/15 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRawPreview(null);
                      setForm(certToForm(cert));
                    }}
                    className="cyber-btn-secondary flex-1 py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(cert)}
                    className="inline-flex items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                    title="Delete certificate"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
