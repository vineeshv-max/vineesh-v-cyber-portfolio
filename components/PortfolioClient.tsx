"use client";

import { useCallback, useState } from "react";
import type {
  Achievement,
  Certificate,
  Education,
  Experience,
  Profile,
  Project,
  ResumeFile,
  Skill,
} from "@/lib/types";
import { CyberGenesisIntro } from "./intro/CyberGenesisIntro";
import { CyberneticBackground } from "./CyberneticBackground";
import { PremiumNavbar } from "./PremiumNavbar";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { SkillsSection } from "./SkillsSection";
import { TimelineSection } from "./TimelineSection";
import { ProjectShowcase } from "./ProjectShowcase";
import { BlogSection } from "./BlogSection";
import { CertificateVault } from "./CertificateVault";
import { AchievementsSection } from "./AchievementsSection";
import { ResumeShowcase } from "./ResumeShowcase";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { ResumeModal } from "./ResumeModal";

interface PortfolioClientProps {
  profile: Profile;
  skills: Skill[];
  education: Education[];
  experiences: Experience[];
  projects: Project[];
  certificates: Certificate[];
  achievements: Achievement[];
  activeResume: ResumeFile | null;
}

export function PortfolioClient({
  profile,
  skills,
  education,
  experiences,
  projects,
  certificates,
  achievements,
  activeResume,
}: PortfolioClientProps) {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [revealed, setRevealed] = useState(true);

  const handleRevealChange = useCallback((isRevealed: boolean) => {
    setRevealed(isRevealed);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <CyberGenesisIntro onRevealChange={handleRevealChange} />

      <div
        className="transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          opacity: revealed ? 1 : 0,
          transform: revealed ? "none" : "scale(1.04)",
          willChange: revealed ? "auto" : "transform, opacity",
        }}
      >
        <CyberneticBackground />
        <div className="relative z-10">
          <PremiumNavbar onOpenResume={() => setResumeOpen(true)} />

          <main>
            <HeroSection
              profile={profile}
              onOpenResume={() => setResumeOpen(true)}
            />
            <AboutSection
              profile={profile}
              stats={{
                certificates: certificates.length,
                internships: experiences.length,
                skills: skills.length,
                languages: profile.languages.length,
              }}
            />
            <SkillsSection skills={skills} />
            <TimelineSection education={education} experiences={experiences} />
            <ProjectShowcase projects={projects} />
            <BlogSection />
            <CertificateVault certificates={certificates} />
            <AchievementsSection achievements={achievements} />
            <ResumeShowcase
              profile={profile}
              resume={activeResume}
              onOpenResume={() => setResumeOpen(true)}
            />
            <ContactSection profile={profile} />
          </main>

          <Footer profile={profile} />
        </div>
      </div>

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        resume={activeResume}
      />
    </div>
  );
}
