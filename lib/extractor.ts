import jsQR from "jsqr";
import sharp from "sharp";
import type {
  CertificateCategory,
  ExtractedCertificateMetadata,
  ExtractedResumeMetadata,
} from "./types";
import { extractYear } from "./utils";

async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import avoids Next.js bundling pdf-parse test assets
    const pdfParseModule = await import("pdf-parse");
    const pdfParse = pdfParseModule.default ?? pdfParseModule;
    const parsed = await pdfParse(buffer);
    return (parsed.text || "").replace(/\s+\n/g, "\n").trim();
  } catch {
    return "";
  }
}

export async function decodeQrFromImageBuffer(buffer: Buffer): Promise<string | null> {
  try {
    const { data, info } = await sharp(buffer)
      .toColourspace("srgb")
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height, {
      inversionAttempts: "dontInvert",
    });
    if (decoded?.data) return decoded.data.trim();

    // Try scanning resized version if very large/small
    const resized = await sharp(buffer)
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: false })
      .toColourspace("srgb")
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const retry = jsQR(new Uint8ClampedArray(resized.data), resized.info.width, resized.info.height, {
      inversionAttempts: "attemptBoth",
    });
    return retry?.data ? retry.data.trim() : null;
  } catch {
    return null;
  }
}

function suggestCategory(text: string): CertificateCategory {
  const lower = text.toLowerCase();
  if (/ethical\s*hack|penetration\s*test|pentest|ceh|bug\s*bounty/.test(lower)) {
    return "Ethical Hacking";
  }
  if (/cyber\s*secur|infosec|soc\s*analyst|network\s*security|tryhackme|ctf|cissp|comptia\s*sec/.test(lower)) {
    return "Cybersecurity";
  }
  if (/intern(ship)?|industrial\s*training/.test(lower)) {
    return "Internships";
  }
  if (/hackathon|hack\s*fest|code\s*sprint/.test(lower)) {
    return "Hackathons";
  }
  if (/symposium|inter-college|college\s*fest/.test(lower)) {
    return "College Symposiums";
  }
  if (/artificial\s*intelligence|\bai\b|machine\s*learning|\bml\b|mcp|automation|llm|generative/.test(lower)) {
    return "Artificial Intelligence";
  }
  if (/full\s*stack|web\s*dev|react|next\.?js|mongodb|html|css|javascript|node\.?js|frontend|backend/.test(lower)) {
    return "Web Development";
  }
  if (/python|java|c\+\+|\bc\s+programming|dsa|algorithms|nptel|programming/.test(lower)) {
    return "Programming";
  }
  if (/webinar|workshop|seminar|conference|bootcamp|event/.test(lower)) {
    return "Technical Events";
  }
  return "Other Achievements";
}

function extractSkillsFromText(text: string): string[] {
  const knownSkills = [
    "Cybersecurity",
    "Ethical Hacking",
    "Python",
    "Java",
    "C++",
    "JavaScript",
    "TypeScript",
    "HTML",
    "CSS",
    "React",
    "Next.js",
    "Node.js",
    "MongoDB",
    "SQL",
    "Full Stack Web Development",
    "AI",
    "Machine Learning",
    "AI Automations",
    "MCP",
    "Data Structures",
    "Algorithms",
    "OOP",
    "Databases",
    "Deployment",
    "Responsive Design",
    "Linux",
    "Networking",
  ];
  const lower = text.toLowerCase();
  const matched: string[] = [];
  for (const skill of knownSkills) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(lower)) {
      matched.push(skill);
    }
  }
  return matched;
}

export async function analyzeCertificateFile(
  buffer: Buffer,
  mimeType: string,
  originalFileName: string
): Promise<ExtractedCertificateMetadata> {
  let rawText = "";
  let qrValue: string | null = null;

  if (mimeType === "application/pdf") {
    rawText = await extractTextFromPdfBuffer(buffer);
  } else if (mimeType.startsWith("image/")) {
    qrValue = await decodeQrFromImageBuffer(buffer);
  }

  const combined = `${originalFileName.replace(/[._-]/g, " ")}\n${rawText}\n${qrValue ?? ""}`;
  const cleanLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2);

  // Extract URL from text or QR
  const urlMatch = combined.match(/https?:\/\/[^\s"'<>)]+/i);
  const verificationUrl =
    qrValue && /^https?:\/\//i.test(qrValue) ? qrValue : urlMatch ? urlMatch[0] : undefined;

  // Extract date
  const dateMatch = combined.match(
    /\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+20\d{2}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+20\d{2}|\d{2}[-/]\d{2}[-/]20\d{2}|(?:JUL|JAN|FEB|AUG|OCT|NOV|DEC)[-\s]+(?:OCT|NOV|DEC|APR|MAY|JUN)\s+20\d{2})\b/i
  );
  const issueDate = dateMatch ? dateMatch[1].trim() : "";

  // Extract credential ID
  const idMatch = combined.match(
    /(?:credential\s*(?:id|no)|certificate\s*(?:id|no)|student\s*id|roll\s*no|blockchain\s*id|badge\s*id)[:\s#]+([A-Z0-9-]{5,40})/i
  );
  const credentialId = idMatch ? idMatch[1].trim() : undefined;

  // Extract issuer
  const issuerMatch = combined.match(
    /(?:issued\s+by|presented\s+by|from|conducted\s+by)[:\s]+([^\n,]{3,60})/i
  );
  const issuingOrganization = issuerMatch ? issuerMatch[1].trim() : "";

  // Extract recipient
  const recipientMatch = combined.match(
    /(?:awarded\s+to|presented\s+to|congratulations\s+to|this\s+is\s+to\s+certify\s+that)\s*\n?\s*([A-Z][A-Za-z.\s]{2,40})/i
  );
  const recipientName = recipientMatch ? recipientMatch[1].trim() : "";

  // Title fallback from filename without inventing claims
  const fallbackTitle = originalFileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const title = cleanLines.find((l) => l.length > 8 && l.length < 90 && !/certificate/i.test(l)) || fallbackTitle;

  const category = suggestCategory(combined);
  const skills = extractSkillsFromText(combined);

  const missingFields: string[] = [];
  if (!recipientName) missingFields.push("recipient name");
  if (!issuingOrganization) missingFields.push("issuing organization");
  if (!issueDate) missingFields.push("issue date");
  if (!rawText && !qrValue) {
    missingFields.push("image text requires manual review (no embedded text layer)");
  }

  return {
    title,
    recipientName: recipientName || "VINEESH V",
    issuingOrganization,
    issueDate,
    year: extractYear(issueDate || originalFileName),
    category,
    certificateType: /intern/i.test(combined)
      ? "Internship Certificate"
      : /workshop|webinar/i.test(combined)
      ? "Certificate of Participation"
      : "Course Completion Certificate",
    credentialId,
    verificationUrl,
    skills,
    needsReview: missingFields.length > 0,
    reviewNotes:
      missingFields.length > 0
        ? `Please verify before publishing: ${missingFields.join(", ")}.`
        : "Metadata extracted from document text.",
    rawTextPreview: rawText.slice(0, 600) || undefined,
  };
}

export async function analyzeResumePdf(buffer: Buffer): Promise<ExtractedResumeMetadata> {
  const rawText = await extractTextFromPdfBuffer(buffer);
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = rawText.match(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|\+\d{1,3}[\s-]?\d[\d\s-]{7,14}/);
  const linkedinMatch = rawText.match(/linkedin\.com\/in\/([a-zA-Z0-9_-]+)|LINKEDIN\s*\n\s*([a-zA-Z0-9_-]+)/i);
  const githubMatch = rawText.match(/github\.com\/([a-zA-Z0-9_-]+)|GITHUB\s*\n\s*([a-zA-Z0-9_-]+)/i);

  const linkedinHandle = linkedinMatch?.[1] || linkedinMatch?.[2];
  const githubHandle = githubMatch?.[1] || githubMatch?.[2];

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const nameMatch = lines.find((l) => /^[A-Z][A-Z\s.]{3,35}$/.test(l) && !/CONTACT|EMAIL|PHONE|PROFILE|SKILLS/.test(l));
  const titleMatch = lines.find((l) => /CYBER\s*SECURITY|COMPUTER\s*SCIENCE|ENGINEER|DEVELOPER/i.test(l) && l.includes("|"));

  const langBlockMatch = rawText.match(/LANGUAGES\s*([\s\S]{0,240})/i);
  const languages = langBlockMatch
    ? langBlockMatch[1]
        .split(/\r?\n/)
        .map((l) => l.replace(/^[•\-*\s]+/, "").trim())
        .filter((l) => l.length > 1 && l.length < 24 && /^[A-Za-z\s]+$/.test(l))
        .slice(0, 8)
    : [];

  const profileMatch = rawText.match(/PROFILE\s*([\s\S]{0,500}?)(?:EXPERIENCE|EDUCATION|PROJECTS|SKILLS|$)/i);
  const educationMatch = rawText.match(/EDUCATION\s*([\s\S]{0,400}?)(?:SELECTED PROJECT|PROJECTS|EXPERIENCE|CERTIFICATIONS|$)/i);
  const experienceMatch = rawText.match(/EXPERIENCE\s*([\s\S]{0,600}?)(?:EDUCATION|PROJECTS|SELECTED PROJECT|$)/i);
  const projectsMatch = rawText.match(/(?:SELECTED\s+)?PROJECTS?\s*([\s\S]{0,500})/i);

  return {
    fullName: nameMatch,
    professionalTitle: titleMatch,
    email: emailMatch?.[0],
    phone: phoneMatch?.[0],
    linkedin: linkedinHandle ? `https://www.linkedin.com/in/${linkedinHandle}` : undefined,
    github: githubHandle ? `https://github.com/${githubHandle}` : undefined,
    summary: profileMatch?.[1]?.replace(/\s+/g, " ").trim(),
    skills: extractSkillsFromText(rawText),
    languages,
    educationText: educationMatch?.[1]?.trim(),
    experienceText: experienceMatch?.[1]?.trim(),
    projectsText: projectsMatch?.[1]?.trim(),
    rawTextPreview: rawText.slice(0, 1200) || undefined,
  };
}
