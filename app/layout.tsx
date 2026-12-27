import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Manrope, Sora, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { CyberCursor } from "@/components/CyberCursor";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vineeshv.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "VINEESH V | Cybersecurity · Software Development · AI",
    template: "%s | VINEESH V",
  },
  description:
    "CYBER NOIR — Signature portfolio of VINEESH V. B.E. Computer Science & Engineering (Cyber Security), Full Stack Developer, Python Programmer, AI Resume Builder, and Cyber AI Tools Hub.",
  keywords: [
    "VINEESH V",
    "Cyber Security",
    "Software Development",
    "AI Resume Builder",
    "Cyber AI Tools Hub",
    "AAA College of Engineering and Technology",
    "Full Stack Developer",
    "Python Programmer",
    "SmartED Innovations",
    "AEX Senora",
  ],
  authors: [{ name: "VINEESH V" }],
  creator: "VINEESH V",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    title: "VINEESH V — Cybersecurity · Software Development · AI",
    description:
      "CYBER NOIR — Signature Edition portfolio featuring verified certificates, AI Resume Builder, Cyber AI Tools Hub blog, and full-stack work.",
    siteName: "VINEESH V",
    images: [
      {
        url: "/uploads/photos/vineesh-hero-portrait.jpeg",
        width: 931,
        height: 1280,
        alt: "VINEESH V Portrait",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VINEESH V | Cybersecurity · Software Development · AI",
    description:
      "Verified credentials, internships, AI Resume Builder, and Cyber AI Tools Hub.",
    images: ["/uploads/photos/vineesh-hero-portrait.jpeg"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#02040a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${sora.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-void font-sans text-slate-200 antialiased">
        <CyberCursor />
        {children}
      </body>
    </html>
  );
}
