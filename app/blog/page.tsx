import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Cpu,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { readPortfolioDb } from "@/lib/db";
import { CyberneticBackground } from "@/components/CyberneticBackground";
import { BLOG_NAME, BLOG_URL } from "@/components/BlogSection";
import { Footer } from "@/components/Footer";
import { BrandMark } from "@/components/PremiumNavbar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Blog — ${BLOG_NAME}`,
  description:
    "Explore Cyber AI Tools Hub (cyberaitoolshub.blogspot.com) — curated insights on cybersecurity, AI tools, automation workflows, and modern software development by VINEESH V.",
};

const FOCUS_TRACKS = [
  {
    icon: ShieldCheck,
    title: "Cybersecurity Guides & Concepts",
    summary:
      "Clear breakdowns of core security principles, safe digital practices, and foundational topics tailored for engineering students and aspiring defenders.",
  },
  {
    icon: Sparkles,
    title: "Curated AI Tools & Workflows",
    summary:
      "Hands-on coverage of emerging AI applications, research helpers, and creative tools that accelerate learning and software productivity.",
  },
  {
    icon: Cpu,
    title: "Automation & Developer Productivity",
    summary:
      "Practical insights on connecting modern AI assistants, coding workflows, and web technologies to save time and build smarter projects.",
  },
  {
    icon: Layers,
    title: "Tech Career & Learning Resources",
    summary:
      "Guides, toolkits, and curated resources designed to help students explore cybersecurity, full-stack development, and applied AI.",
  },
];

export default async function BlogPage() {
  const data = await readPortfolioDb();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <CyberneticBackground subtle />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-noir-950/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" data-cursor="link" className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
              <BrandMark />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300">
              {data.profile.fullName}
            </span>
          </Link>
          <Link
            href="/"
            data-cursor="button"
            className="cyber-btn-secondary px-4 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 sm:py-24">
        <span className="section-eyebrow">Publication &amp; Journal</span>

        <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          <span className="cyber-heading-gradient">{BLOG_NAME}</span>
        </h1>

        <a
          href={BLOG_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="link"
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-4 py-1.5 font-mono text-xs text-cyan-200 transition hover:border-cyan-200/60 hover:bg-cyan-400/20"
        >
          <Globe className="h-3.5 w-3.5" />
          cyberaitoolshub.blogspot.com
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {/* Primary Blog Card + Summary */}
        <section className="noir-panel mt-10 rounded-[2.2rem] p-8 sm:p-12">
          <div className="max-w-3xl space-y-5 text-base leading-8 text-slate-300 sm:text-lg">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              About the Blog
            </h2>
            <p>
              <strong className="text-white">{BLOG_NAME}</strong> is my dedicated online publication hosted on{" "}
              <a
                href={BLOG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-200"
              >
                cyberaitoolshub.blogspot.com
              </a>
              , created to explore practical artificial intelligence tools, modern cybersecurity concepts, and productivity workflows for students, builders, and tech enthusiasts.
            </p>
            <p>
              Rather than abstract theory alone, the blog focuses on concise, actionable breakdowns — spotlighting useful AI platforms, emerging tech tools, security awareness, and resources that help readers work smarter and stay informed in a fast-moving digital landscape.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={BLOG_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="button"
              className="cyber-btn-primary px-7 py-3.5"
            >
              <BookOpen className="h-4 w-4" />
              Visit Cyber AI Tools Hub
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link
              href="/#contact"
              data-cursor="button"
              className="cyber-btn-secondary px-6 py-3.5"
            >
              Suggest a Topic
            </Link>
          </div>
        </section>

        {/* Topics Covered */}
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Key Themes &amp; Summary
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Topics explored across the publication to bridge cybersecurity fundamentals with applied AI tooling.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {FOCUS_TRACKS.map((track) => {
              const Icon = track.icon;
              return (
                <article
                  key={track.title}
                  className="noir-panel cyber-glass-hover rounded-3xl p-7"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">
                    {track.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-slate-400">
                    {track.summary}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <div className="relative z-10">
        <Footer profile={data.profile} />
      </div>
    </div>
  );
}
