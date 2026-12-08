
import "./globals.css";
import { Intro } from "@/components/Intro";

export const metadata = {
  title: "Skill Gap Calculator | Career clarity, built around you",
  description:
    "A student-first skill assessment and career planning platform.",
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
