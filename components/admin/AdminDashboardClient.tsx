"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  Database,
  Edit3,
  FileText,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  User,
} from "lucide-react";
import { SKILL_CATEGORIES } from "@/lib/constants";
import type {
  Achievement,
  Education,
  Experience,
  PortfolioData,
  Project,
  Skill,
  SkillCategory,
} from "@/lib/types";
import { CyberneticBackground } from "../CyberneticBackground";
import { CyberLogo } from "../Navbar";
import { CertificateManager } from "./CertificateManager";
import { ResumeManager } from "./ResumeManager";

type TabId =
  | "overview"
  | "profile"
  | "resume"
  | "certificates"
  | "skills"
  | "projects"
  | "education"
  | "experiences"
  | "achievements"
  | "messages";

interface SessionState {
  authenticated: boolean;
  email: string | null;
  authConfigured: boolean;
  storageMode: "supabase" | "local";
}

interface AdminDataPayload extends PortfolioData {
  storageMode: "supabase" | "local";
}

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Links", icon: User },
  { id: "resume", label: "Resume", icon: FileText },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "skills", label: "Skills", icon: Cpu },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experiences", label: "Experience", icon: Briefcase },
  { id: "achievements", label: "Achievements", icon: Trophy },
  { id: "messages", label: "Messages", icon: Inbox },
];

export function AdminDashboardClient() {
  const [session, setSession] = useState<SessionState | null>(null);
  const [data, setData] = useState<AdminDataPayload | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const notify = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadAdminData = useCallback(async () => {
    const res = await fetch("/api/admin/data", { cache: "no-store" });
    if (res.status === 401) {
      setSession((prev) => (prev ? { ...prev, authenticated: false } : null));
      return;
    }
    if (!res.ok) return;
    const json = (await res.json()) as AdminDataPayload;
    setData(json);
  }, []);

  const checkSession = useCallback(async () => {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    const json = (await res.json()) as SessionState;
    setSession(json);
    if (json.authenticated) {
      await loadAdminData();
    }
  }, [loadAdminData]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error || "Sign in failed.");
        return;
      }
      setLoginPassword("");
      await checkSession();
      notify("success", "Authenticated successfully.");
    } catch {
      notify("error", "Network error while signing in.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
    await checkSession();
  }

  async function uploadAsset(file: File, folder: "photos" | "projects"): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = (await res.json()) as { fileUrl?: string; error?: string };
    if (!res.ok || !json.fileUrl) {
      notify("error", json.error || "Upload failed.");
      return null;
    }
    notify("success", "File uploaded!");
    return json.fileUrl;
  }

  if (!session) {
    return (
      <div className="relative flex min-h-screen items-center justify-center text-sm text-slate-400">
        <CyberneticBackground subtle />
        <span className="relative z-10">Initializing secure admin console...</span>
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
        <CyberneticBackground subtle />
        <div className="cyber-glass relative z-10 w-full max-w-md rounded-3xl p-8 shadow-glow-strong">
          <div className="flex items-center gap-3">
            <CyberLogo size={40} />
            <div>
              <h1 className="font-display text-xl font-bold text-white">Admin Vault</h1>
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
                VINEESH V Portfolio Control
              </p>
            </div>
          </div>

          {!session.authConfigured && (
            <div className="mt-5 rounded-xl border border-amber-400/35 bg-amber-400/10 p-3.5 text-xs text-amber-200">
              Admin authentication env vars are not configured. Set{" "}
              <code className="font-mono">ADMIN_EMAIL</code> and{" "}
              <code className="font-mono">ADMIN_PASSWORD</code> in{" "}
              <code className="font-mono">.env.local</code>.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@example.com"
                className="cyber-input"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="cyber-input"
              />
            </div>

            {toast && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  toast.type === "error"
                    ? "border-rose-400/35 bg-rose-500/10 text-rose-200"
                    : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                }`}
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {toast.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="cyber-btn-primary w-full py-3"
            >
              <Lock className="h-4 w-4" />
              {loginLoading ? "Verifying..." : "Sign In Securely"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-cyan-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Portfolio
          </Link>
        </div>
      </div>
    );
  }

  const unreadMessages = data?.messages.filter((m) => !m.read).length ?? 0;
  const reviewCerts = data?.certificates.filter((c) => c.needsReview).length ?? 0;

  return (
    <div className="relative min-h-screen text-slate-200">
      <CyberneticBackground subtle />
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-sky-400/15 bg-navy-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <CyberLogo size={32} />
            <div>
              <div className="font-display text-sm font-bold text-white">
                Portfolio Command Center
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {session.email}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-sky-300">
                  <Database className="h-3 w-3" />
                  {data?.storageMode === "supabase" ? "Supabase Cloud" : "Local Storage"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/" className="cyber-btn-secondary px-3 py-1.5 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" />
              Live Site
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-xl sm:text-sm"
          style={{
            backgroundColor: toast.type === "success" ? "rgba(6, 78, 59, 0.92)" : "rgba(136, 19, 55, 0.92)",
            borderColor: toast.type === "success" ? "rgba(52, 211, 153, 0.5)" : "rgba(251, 113, 133, 0.5)",
          }}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-300" />
          )}
          <span className="text-white">{toast.text}</span>
        </div>
      )}

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="cyber-glass flex flex-row flex-wrap gap-1 rounded-2xl p-2 lg:flex-col">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const badge =
                tab.id === "messages" && unreadMessages > 0
                  ? unreadMessages
                  : tab.id === "certificates" && reviewCerts > 0
                  ? reviewCerts
                  : 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                    activeTab === tab.id
                      ? "bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/35"
                      : "text-slate-400 hover:bg-navy-800/70 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {tab.label}
                  </span>
                  {badge > 0 && (
                    <span className="rounded-full bg-cyan-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Panel */}
        <main className="lg:col-span-9">
          {!data ? (
            <div className="cyber-glass rounded-3xl p-8 text-center text-sm text-slate-400">
              Loading portfolio records...
            </div>
          ) : activeTab === "overview" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Certificates", val: data.certificates.length, tab: "certificates" as TabId },
                  { label: "Projects", val: data.projects.length, tab: "projects" as TabId },
                  { label: "Skills", val: data.skills.length, tab: "skills" as TabId },
                  { label: "Unread Messages", val: unreadMessages, tab: "messages" as TabId },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => setActiveTab(stat.tab)}
                    className="cyber-glass cyber-glass-hover rounded-2xl p-5 text-left"
                  >
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </div>
                    <div className="mt-2 font-display text-3xl font-bold text-cyan-300">
                      {stat.val}
                    </div>
                  </button>
                ))}
              </div>

              <div className="cyber-glass rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-white">Quick Actions</h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setActiveTab("certificates")} className="cyber-btn-primary text-xs">
                    <Award className="h-4 w-4" />
                    Upload New Certificate
                  </button>
                  <button type="button" onClick={() => setActiveTab("resume")} className="cyber-btn-secondary text-xs">
                    <FileText className="h-4 w-4" />
                    Update Resume PDF
                  </button>
                  <button type="button" onClick={() => setActiveTab("projects")} className="cyber-btn-secondary text-xs">
                    <FolderGit2 className="h-4 w-4" />
                    Add New Project
                  </button>
                  <button type="button" onClick={() => setActiveTab("profile")} className="cyber-btn-secondary text-xs">
                    <User className="h-4 w-4" />
                    Edit Profile &amp; Socials
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === "profile" ? (
            <ProfileEditor
              profile={data.profile}
              onSave={async () => {
                await loadAdminData();
              }}
              uploadAsset={(f) => uploadAsset(f, "photos")}
              notify={notify}
            />
          ) : activeTab === "resume" ? (
            <ResumeManager resumes={data.resumes} onRefresh={loadAdminData} notify={notify} />
          ) : activeTab === "certificates" ? (
            <CertificateManager certificates={data.certificates} onRefresh={loadAdminData} notify={notify} />
          ) : activeTab === "skills" ? (
            <SkillsManager skills={data.skills} onRefresh={loadAdminData} notify={notify} />
          ) : activeTab === "projects" ? (
            <ProjectsManager
              projects={data.projects}
              onRefresh={loadAdminData}
              uploadThumb={(f) => uploadAsset(f, "projects")}
              notify={notify}
            />
          ) : activeTab === "education" ? (
            <EducationManager education={data.education} onRefresh={loadAdminData} notify={notify} />
          ) : activeTab === "experiences" ? (
            <ExperienceManager experiences={data.experiences} onRefresh={loadAdminData} notify={notify} />
          ) : activeTab === "achievements" ? (
            <AchievementsManager achievements={data.achievements} onRefresh={loadAdminData} notify={notify} />
          ) : (
            <MessagesManager messages={data.messages} onRefresh={loadAdminData} notify={notify} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ---------------- Profile & Socials Editor ---------------- */
function ProfileEditor({
  profile,
  onSave,
  uploadAsset,
  notify,
}: {
  profile: PortfolioData["profile"];
  onSave: () => Promise<void>;
  uploadAsset: (f: File) => Promise<string | null>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  const [form, setForm] = useState(profile);
  const [rolesText, setRolesText] = useState(profile.roles.join(", "));
  const [langsText, setLangsText] = useState(profile.languages.join(", "));
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          roles: rolesText.split(",").map((s) => s.trim()).filter(Boolean),
          languages: langsText.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify("error", json.error || "Failed to update profile.");
        return;
      }
      notify("success", "Profile & social links updated!");
      await onSave();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="cyber-glass space-y-5 rounded-3xl p-6">
      <h2 className="font-display text-xl font-bold text-white">Profile &amp; Social Links</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Full Name</label>
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Professional Title</label>
          <input value={form.professionalTitle} onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })} className="cyber-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Hero Headline</label>
          <input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className="cyber-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Animated Roles (comma-separated)</label>
          <input value={rolesText} onChange={(e) => setRolesText(e.target.value)} className="cyber-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Hero Short Introduction</label>
          <textarea rows={3} value={form.shortIntro} onChange={(e) => setForm({ ...form, shortIntro: e.target.value })} className="cyber-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">About Me (blank line creates new paragraph)</label>
          <textarea rows={6} value={form.aboutMe} onChange={(e) => setForm({ ...form, aboutMe: e.target.value })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Mobile Phone</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Location</label>
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Languages (comma-separated)</label>
          <input value={langsText} onChange={(e) => setLangsText(e.target.value)} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">LinkedIn URL</label>
          <input value={form.socialLinks.linkedin ?? ""} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">GitHub URL</label>
          <input value={form.socialLinks.github ?? ""} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })} className="cyber-input" />
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">Hero Photo</label>
          <div className="flex gap-2">
            <input value={form.heroPhotoUrl} onChange={(e) => setForm({ ...form, heroPhotoUrl: e.target.value })} className="cyber-input flex-1" />
            <label className="cyber-btn-secondary cursor-pointer px-3 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadAsset(f);
                    if (url) setForm({ ...form, heroPhotoUrl: url });
                  }
                }}
              />
            </label>
          </div>
        </div>
        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">About Photo</label>
          <div className="flex gap-2">
            <input value={form.aboutPhotoUrl} onChange={(e) => setForm({ ...form, aboutPhotoUrl: e.target.value })} className="cyber-input flex-1" />
            <label className="cyber-btn-secondary cursor-pointer px-3 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadAsset(f);
                    if (url) setForm({ ...form, aboutPhotoUrl: url });
                  }
                }}
              />
            </label>
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="cyber-btn-primary">
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Profile Changes"}
      </button>
    </form>
  );
}

/* ---------------- Skills CRUD ---------------- */
function SkillsManager({
  skills,
  onRefresh,
  notify,
}: {
  skills: Skill[];
  onRefresh: () => Promise<void>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Skill> | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.name) return;
    const res = await fetch("/api/admin/skills", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (!res.ok) return notify("error", "Could not save skill.");
    notify("success", editing.id ? "Skill updated." : "Skill added.");
    setEditing(null);
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this skill?")) return;
    await fetch(`/api/admin/skills?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("success", "Skill removed.");
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="cyber-glass flex items-center justify-between rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-white">Skills ({skills.length})</h2>
        <button
          type="button"
          onClick={() => setEditing({ name: "", category: "Cybersecurity", description: "", proficiencyLevel: "", source: "Manual" })}
          className="cyber-btn-primary text-xs"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="cyber-glass grid grid-cols-1 gap-4 rounded-2xl border-cyan-400/40 p-5 sm:grid-cols-2">
          <input required placeholder="Skill name" value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="cyber-input" />
          <select value={editing.category ?? "Cybersecurity"} onChange={(e) => setEditing({ ...editing, category: e.target.value as SkillCategory })} className="cyber-input">
            {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="Optional proficiency level (e.g. Intermediate)" value={editing.proficiencyLevel ?? ""} onChange={(e) => setEditing({ ...editing, proficiencyLevel: e.target.value })} className="cyber-input" />
          <input placeholder="Source (e.g. Resume, Course)" value={editing.source ?? ""} onChange={(e) => setEditing({ ...editing, source: e.target.value })} className="cyber-input" />
          <input placeholder="Short description" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="cyber-input sm:col-span-2" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="cyber-btn-primary text-xs">Save Skill</button>
            <button type="button" onClick={() => setEditing(null)} className="cyber-btn-secondary text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {skills.map((s) => (
          <div key={s.id} className="cyber-glass flex items-start justify-between gap-3 rounded-2xl p-4">
            <div className="min-w-0">
              <div className="font-semibold text-white">{s.name}</div>
              <div className="font-mono text-[10px] text-cyan-300">{s.category}</div>
              {s.description && <p className="mt-1 text-xs text-slate-400">{s.description}</p>}
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button type="button" onClick={() => setEditing(s)} className="rounded-lg border border-sky-400/20 p-1.5 text-slate-300 hover:text-cyan-200"><Edit3 className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => void remove(s.id)} className="rounded-lg border border-rose-400/25 p-1.5 text-rose-300 hover:bg-rose-500/20"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Projects CRUD ---------------- */
function ProjectsManager({
  projects,
  onRefresh,
  uploadThumb,
  notify,
}: {
  projects: Project[];
  onRefresh: () => Promise<void>;
  uploadThumb: (f: File) => Promise<string | null>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  const [editing, setEditing] = useState<(Partial<Project> & { stackText?: string; highlightsText?: string }) | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.name) return;
    const payload = {
      ...editing,
      techStack: (editing.stackText ?? "").split(",").map((s) => s.trim()).filter(Boolean),
      highlights: (editing.highlightsText ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    };
    const res = await fetch("/api/admin/projects", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return notify("error", "Could not save project.");
    notify("success", editing.id ? "Project updated." : "Project added!");
    setEditing(null);
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this project?")) return;
    await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("success", "Project deleted.");
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="cyber-glass flex items-center justify-between rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-white">Projects ({projects.length})</h2>
        <button
          type="button"
          onClick={() => setEditing({ name: "", shortDescription: "", detailedDescription: "", status: "Completed", stackText: "", highlightsText: "" })}
          className="cyber-btn-primary text-xs"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="cyber-glass grid grid-cols-1 gap-4 rounded-2xl border-cyan-400/40 p-5 sm:grid-cols-2">
          <input required placeholder="Project Name" value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="cyber-input" />
          <select value={editing.status ?? "Completed"} onChange={(e) => setEditing({ ...editing, status: e.target.value as Project["status"] })} className="cyber-input">
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Archived">Archived</option>
          </select>
          <input required placeholder="Short Description" value={editing.shortDescription ?? ""} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} className="cyber-input sm:col-span-2" />
          <textarea rows={4} placeholder="Detailed Description" value={editing.detailedDescription ?? ""} onChange={(e) => setEditing({ ...editing, detailedDescription: e.target.value })} className="cyber-input sm:col-span-2" />
          <input placeholder="Tech stack (comma-separated)" value={editing.stackText ?? ""} onChange={(e) => setEditing({ ...editing, stackText: e.target.value })} className="cyber-input sm:col-span-2" />
          <input placeholder="GitHub URL (optional)" value={editing.githubUrl ?? ""} onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })} className="cyber-input" />
          <input placeholder="Live Deployment URL (optional)" value={editing.liveUrl ?? ""} onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })} className="cyber-input" />
          <div className="flex gap-2 sm:col-span-2">
            <input placeholder="Thumbnail URL (optional)" value={editing.thumbnailUrl ?? ""} onChange={(e) => setEditing({ ...editing, thumbnailUrl: e.target.value })} className="cyber-input flex-1" />
            <label className="cyber-btn-secondary cursor-pointer px-3 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadThumb(f);
                    if (url) setEditing({ ...editing, thumbnailUrl: url });
                  }
                }}
              />
            </label>
          </div>
          <textarea rows={3} placeholder="Highlights (one per line)" value={editing.highlightsText ?? ""} onChange={(e) => setEditing({ ...editing, highlightsText: e.target.value })} className="cyber-input sm:col-span-2" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="cyber-btn-primary text-xs">Save Project</button>
            <button type="button" onClick={() => setEditing(null)} className="cyber-btn-secondary text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="cyber-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <div className="max-w-xl">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-bold text-white">{p.name}</h3>
                <span className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">{p.status}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{p.shortDescription}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing({ ...p, stackText: p.techStack.join(", "), highlightsText: p.highlights.join("\n") })}
                className="cyber-btn-secondary px-3 py-1.5 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button type="button" onClick={() => void remove(p.id)} className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-rose-300 hover:bg-rose-500/20">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Education CRUD ---------------- */
function EducationManager({
  education,
  onRefresh,
  notify,
}: {
  education: Education[];
  onRefresh: () => Promise<void>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  const [editing, setEditing] = useState<(Partial<Education> & { skillsText?: string }) | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.institution) return;
    const payload = { ...editing, skills: (editing.skillsText ?? "").split(",").map((s) => s.trim()).filter(Boolean) };
    const res = await fetch("/api/admin/education", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return notify("error", "Save failed.");
    notify("success", "Education entry saved.");
    setEditing(null);
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="cyber-glass flex items-center justify-between rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-white">Education ({education.length})</h2>
        <button type="button" onClick={() => setEditing({ institution: "", degree: "", duration: "", skillsText: "" })} className="cyber-btn-primary text-xs">
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      </div>
      {editing && (
        <form onSubmit={save} className="cyber-glass grid grid-cols-1 gap-4 rounded-2xl p-5 sm:grid-cols-2">
          <input required placeholder="Institution" value={editing.institution ?? ""} onChange={(e) => setEditing({ ...editing, institution: e.target.value })} className="cyber-input" />
          <input required placeholder="Degree" value={editing.degree ?? ""} onChange={(e) => setEditing({ ...editing, degree: e.target.value })} className="cyber-input" />
          <input required placeholder="Duration" value={editing.duration ?? ""} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} className="cyber-input" />
          <input placeholder="Location" value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} className="cyber-input" />
          <textarea rows={2} placeholder="Description" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="cyber-input sm:col-span-2" />
          <input placeholder="Skills (comma-separated)" value={editing.skillsText ?? ""} onChange={(e) => setEditing({ ...editing, skillsText: e.target.value })} className="cyber-input sm:col-span-2" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="cyber-btn-primary text-xs">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="cyber-btn-secondary text-xs">Cancel</button>
          </div>
        </form>
      )}
      {education.map((edu) => (
        <div key={edu.id} className="cyber-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div>
            <div className="font-display font-bold text-white">{edu.institution}</div>
            <div className="text-xs text-sky-200">{edu.degree} · {edu.duration}</div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing({ ...edu, skillsText: edu.skills.join(", ") })} className="cyber-btn-secondary px-3 py-1.5 text-xs">Edit</button>
            <button type="button" onClick={async () => { await fetch(`/api/admin/education?id=${encodeURIComponent(edu.id)}`, { method: "DELETE" }); await onRefresh(); }} className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2 text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Experience CRUD ---------------- */
function ExperienceManager({
  experiences,
  onRefresh,
  notify,
}: {
  experiences: Experience[];
  onRefresh: () => Promise<void>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  const [editing, setEditing] = useState<(Partial<Experience> & { skillsText?: string }) | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.organization) return;
    const payload = { ...editing, skills: (editing.skillsText ?? "").split(",").map((s) => s.trim()).filter(Boolean) };
    const res = await fetch("/api/admin/experiences", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return notify("error", "Save failed.");
    notify("success", "Experience saved.");
    setEditing(null);
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="cyber-glass flex items-center justify-between rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-white">Experience ({experiences.length})</h2>
        <button type="button" onClick={() => setEditing({ organization: "", role: "", duration: "", status: "completed", description: "", skillsText: "" })} className="cyber-btn-primary text-xs">
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>
      {editing && (
        <form onSubmit={save} className="cyber-glass grid grid-cols-1 gap-4 rounded-2xl p-5 sm:grid-cols-2">
          <input required placeholder="Organization" value={editing.organization ?? ""} onChange={(e) => setEditing({ ...editing, organization: e.target.value })} className="cyber-input" />
          <input required placeholder="Role" value={editing.role ?? ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} className="cyber-input" />
          <input required placeholder="Duration" value={editing.duration ?? ""} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} className="cyber-input" />
          <select value={editing.status ?? "completed"} onChange={(e) => setEditing({ ...editing, status: e.target.value as Experience["status"] })} className="cyber-input">
            <option value="upcoming">Upcoming</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
          <textarea required rows={3} placeholder="Description" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="cyber-input sm:col-span-2" />
          <input placeholder="Skills (comma-separated)" value={editing.skillsText ?? ""} onChange={(e) => setEditing({ ...editing, skillsText: e.target.value })} className="cyber-input" />
          <input placeholder="Supporting Document URL (optional)" value={editing.supportingDocUrl ?? ""} onChange={(e) => setEditing({ ...editing, supportingDocUrl: e.target.value })} className="cyber-input" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="cyber-btn-primary text-xs">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="cyber-btn-secondary text-xs">Cancel</button>
          </div>
        </form>
      )}
      {experiences.map((exp) => (
        <div key={exp.id} className="cyber-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white">{exp.organization}</span>
              <span className="rounded-md border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase text-cyan-200">{exp.status}</span>
            </div>
            <div className="text-xs text-slate-300">{exp.role} · {exp.duration}</div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing({ ...exp, skillsText: exp.skills.join(", ") })} className="cyber-btn-secondary px-3 py-1.5 text-xs">Edit</button>
            <button type="button" onClick={async () => { await fetch(`/api/admin/experiences?id=${encodeURIComponent(exp.id)}`, { method: "DELETE" }); await onRefresh(); }} className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2 text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Achievements CRUD ---------------- */
function AchievementsManager({
  achievements,
  onRefresh,
  notify,
}: {
  achievements: Achievement[];
  onRefresh: () => Promise<void>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Achievement> | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title) return;
    const res = await fetch("/api/admin/achievements", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (!res.ok) return notify("error", "Save failed.");
    notify("success", "Achievement saved.");
    setEditing(null);
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="cyber-glass flex items-center justify-between rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-white">Achievements ({achievements.length})</h2>
        <button type="button" onClick={() => setEditing({ title: "", issuer: "", date: "", description: "" })} className="cyber-btn-primary text-xs">
          <Plus className="h-4 w-4" />
          Add Achievement
        </button>
      </div>
      {editing && (
        <form onSubmit={save} className="cyber-glass grid grid-cols-1 gap-4 rounded-2xl p-5 sm:grid-cols-2">
          <input required placeholder="Title" value={editing.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="cyber-input sm:col-span-2" />
          <input placeholder="Issuer" value={editing.issuer ?? ""} onChange={(e) => setEditing({ ...editing, issuer: e.target.value })} className="cyber-input" />
          <input placeholder="Date" value={editing.date ?? ""} onChange={(e) => setEditing({ ...editing, date: e.target.value })} className="cyber-input" />
          <textarea required rows={2} placeholder="Description" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="cyber-input sm:col-span-2" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="cyber-btn-primary text-xs">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="cyber-btn-secondary text-xs">Cancel</button>
          </div>
        </form>
      )}
      {achievements.map((ach) => (
        <div key={ach.id} className="cyber-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
          <div>
            <div className="font-display font-bold text-white">{ach.title}</div>
            <div className="text-xs text-slate-400">{ach.issuer} · {ach.date}</div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing(ach)} className="cyber-btn-secondary px-3 py-1.5 text-xs">Edit</button>
            <button type="button" onClick={async () => { await fetch(`/api/admin/achievements?id=${encodeURIComponent(ach.id)}`, { method: "DELETE" }); await onRefresh(); }} className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2 text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Contact Messages Inbox ---------------- */
function MessagesManager({
  messages,
  onRefresh,
  notify,
}: {
  messages: PortfolioData["messages"];
  onRefresh: () => Promise<void>;
  notify: (t: "success" | "error", msg: string) => void;
}) {
  async function toggleRead(msg: PortfolioData["messages"][0]) {
    await fetch("/api/admin/messages", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, read: !msg.read }),
    });
    await onRefresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this message?")) return;
    await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    notify("success", "Message deleted.");
    await onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="cyber-glass rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-white">Contact Messages ({messages.length})</h2>
      </div>
      {messages.length === 0 ? (
        <div className="cyber-glass rounded-2xl p-10 text-center text-sm text-slate-400">
          No messages received yet.
        </div>
      ) : (
        messages.map((msg) => (
          <div
            key={msg.id}
            className={`cyber-glass rounded-2xl p-5 ${msg.read ? "opacity-75" : "border-cyan-400/40"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-white">{msg.subject}</span>
                  {!msg.read && (
                    <span className="rounded-full bg-cyan-400 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-slate-950">
                      New
                    </span>
                  )}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-cyan-300">
                  {msg.name} &lt;{msg.email}&gt; · {new Date(msg.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => void toggleRead(msg)} className="cyber-btn-secondary px-3 py-1 text-xs">
                  {msg.read ? "Mark Unread" : "Mark Read"}
                </button>
                <button type="button" onClick={() => void remove(msg.id)} className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-1.5 text-rose-300">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-200">{msg.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
