export type CertificateCategory =
  | "Cybersecurity"
  | "Ethical Hacking"
  | "Programming"
  | "Web Development"
  | "Artificial Intelligence"
  | "Internships"
  | "Hackathons"
  | "College Symposiums"
  | "Technical Events"
  | "Other Achievements";

export type SkillCategory =
  | "Programming Languages"
  | "Web Development"
  | "Cybersecurity"
  | "Computer Science Fundamentals"
  | "Tools and Technologies"
  | "AI Development";

export interface SocialLinks {
  linkedin?: string;
  github?: string;
  twitter?: string;
  website?: string;
  instagram?: string;
}

export interface Profile {
  fullName: string;
  professionalTitle: string;
  headline: string;
  roles: string[];
  shortIntro: string;
  aboutMe: string;
  email: string;
  phone: string;
  location: string;
  languages: string[];
  heroPhotoUrl: string;
  aboutPhotoUrl: string;
  socialLinks: SocialLinks;
  updatedAt: string;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description?: string;
  /** Optional only — NEVER invent proficiency percentages. */
  proficiencyLevel?: string;
  /** Source of verification e.g. "Resume", "Certificate: MongoDB" */
  source?: string;
  sortOrder: number;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  duration: string;
  location?: string;
  description?: string;
  skills: string[];
  supportingDocUrl?: string;
  logoUrl?: string;
  sortOrder: number;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  duration: string;
  status: "completed" | "upcoming" | "ongoing";
  description: string;
  skills: string[];
  supportingDocUrl?: string;
  logoUrl?: string;
  sortOrder: number;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  thumbnailUrl?: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  status: "Completed" | "In Progress" | "Upcoming" | "Archived";
  featured: boolean;
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  title: string;
  recipientName: string;
  issuingOrganization: string;
  issueDate: string;
  year: number;
  category: CertificateCategory;
  certificateType: string;
  credentialId?: string;
  verificationUrl?: string;
  skills: string[];
  fileUrl: string;
  fileMimeType: string;
  originalFileName: string;
  scoreOrDetails?: string;
  needsReview: boolean;
  reviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  issuer?: string;
  date?: string;
  description: string;
  category?: string;
  supportingDocUrl?: string;
  createdAt: string;
}

export interface ResumeFile {
  id: string;
  fileName: string;
  originalFileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: string;
  isActive: boolean;
  extractedSummary?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PortfolioData {
  profile: Profile;
  skills: Skill[];
  education: Education[];
  experiences: Experience[];
  projects: Project[];
  certificates: Certificate[];
  achievements: Achievement[];
  resumes: ResumeFile[];
  messages: ContactMessage[];
}

export interface ExtractedCertificateMetadata {
  title: string;
  recipientName: string;
  issuingOrganization: string;
  issueDate: string;
  year: number;
  category: CertificateCategory;
  certificateType: string;
  credentialId?: string;
  verificationUrl?: string;
  skills: string[];
  needsReview: boolean;
  reviewNotes: string;
  rawTextPreview?: string;
}

export interface ExtractedResumeMetadata {
  fullName?: string;
  professionalTitle?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  summary?: string;
  skills: string[];
  languages: string[];
  educationText?: string;
  experienceText?: string;
  projectsText?: string;
  rawTextPreview?: string;
}
