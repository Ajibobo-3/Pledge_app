import type { Metadata, Viewport } from "next";
import "./globals.css";

const description =
  "Yes-or-no event markets with live odds and a live activity feed. SOL above $X Friday? SpaceX IPO in 2026? If you can ask it, you can bet it.";

export const metadata: Metadata = {
  title: "ARENA: If you can ask it, you can bet it.",
  description,
  openGraph: { title: "ARENA", description, type: "website", siteName: "ARENA" },
  twitter: { card: "summary_large_image", title: "ARENA: If you can ask it, you can bet it.", description },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0B0B10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Unbounded:wght@600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
