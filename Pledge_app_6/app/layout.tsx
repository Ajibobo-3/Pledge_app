import type { Metadata, Viewport } from "next";
import "./globals.css";

const description =
  "One-tap borrowing against JitoSOL, JTO, JUP or a trending Solana meme. Get SOL or USDC with a live rate, a health bar and your liquidation price. Borrow privately with Helius Privacy Rings.";

export const metadata: Metadata = {
  metadataBase: new URL("https://pledgeapp-ruddy.vercel.app"),
  title: "PLEDGE: Don't sell the bag. Pledge it.",
  description,
  openGraph: { title: "PLEDGE", description, type: "website", siteName: "PLEDGE" },
  twitter: { card: "summary_large_image", title: "PLEDGE: Don't sell the bag. Pledge it.", description },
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
