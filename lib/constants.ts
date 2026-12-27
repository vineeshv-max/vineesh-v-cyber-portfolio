import type { CertificateCategory, SkillCategory } from "./types";

export const CERTIFICATE_CATEGORIES: CertificateCategory[] = [
  "Cybersecurity",
  "Ethical Hacking",
  "Programming",
  "Web Development",
  "Artificial Intelligence",
  "Internships",
  "Hackathons",
  "College Symposiums",
  "Technical Events",
  "Other Achievements",
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  "Programming Languages",
  "Web Development",
  "Cybersecurity",
  "Computer Science Fundamentals",
  "Tools and Technologies",
  "AI Development",
];

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB

export const ALLOWED_CERTIFICATE_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
];

export const ALLOWED_RESUME_MIME_TYPES = ["application/pdf"];
