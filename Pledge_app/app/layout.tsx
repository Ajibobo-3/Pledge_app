import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PLEDGE: Don't sell the bag. Pledge it.",
  description: "One-tap borrowing against kHYPE, KNTQ, MONTRA or a trending meme. Get HYPE or USDC with a live rate, a health bar and your liquidation price.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0E0F0C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
