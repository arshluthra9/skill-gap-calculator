
import type { Metadata } from "next";
import "./globals.css";
import { Intro } from "@/components/Intro";

export const metadata: Metadata = {
  metadataBase: new URL("https://skill-gap-calculator.vercel.app"),

  title: {
    default: "Skill Gap Calculator – Free Career & Skill Assessment for Students | SKILL OS",
    template: "%s | SKILL OS",
  },

  description:
    "Discover your career potential with SKILL OS, a free skill gap calculator for college students. Assess your technical and soft skills, explore career paths, identify skill gaps, and build a personalised learning roadmap.",

  applicationName: "SKILL OS",

  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/icon.png",
  },

  keywords: [
    "skill gap calculator",
    "free skill assessment for students",
    "career assessment for college students",
    "career guidance platform",
    "student skill assessment",
    "career roadmap",
    "technical skills assessment",
    "soft skills assessment",
    "SKILL OS",
    "CGC University Mohali",
  ],

  authors: [
    { name: "Arshpreet Singh Luthra" },
  ],

  creator: "Arshpreet Singh Luthra",

  category: "education",

  openGraph: {
    title: "SKILL OS – Discover Your Career Potential",
    description:
      "Assess your skills, discover career opportunities, identify skill gaps, and build your personalised career roadmap. Free for students.",
    url: "https://skill-gap-calculator.vercel.app",
    siteName: "SKILL OS",
    type: "website",
    locale: "en_IN",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  verification: {
    google: "MambgbW0AMKo62U4mOiaJYKoTcbfFlMcjIafSuQwNuk",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Intro />
        {children}
      </body>
    </html>
  );
}
