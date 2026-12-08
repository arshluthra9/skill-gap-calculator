
import "./globals.css";

export const metadata = {
  title: "Skill Gap Calculator | Career clarity, built around you",
  description:
    "A student-first skill assessment and career planning platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
