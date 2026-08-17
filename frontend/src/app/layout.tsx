import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Providers from "@/components/shared/Providers";

// ─── Fonts ────────────────────────────────────────────────────────────────────
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// ─── SEO Metadata ─────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: "Krishna Ayurved & Panchkarma Centre | Dr. Bharatiben Patel",
    template: "%s | Krishna Ayurved",
  },
  description:
    "Rooted in Tradition, Guided by Science. Book consultations, shop authentic Ayurvedic products, and take your Dosha quiz at Krishna Ayurved & Panchkarma Centre, Ahmedabad.",
  keywords: [
    "Ayurved",
    "Panchkarma",
    "Ayurvedic doctor Ahmedabad",
    "Dr. Bharatiben Patel",
    "Dosha quiz",
    "Ayurvedic products",
    "online consultation",
    "Nikol Ahmedabad",
  ],
  authors: [{ name: "Dr. Bharatiben Patel" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Krishna Ayurved & Panchkarma Centre",
    title: "Krishna Ayurved & Panchkarma Centre",
    description:
      "Book appointments, shop Ayurvedic products, take your Dosha quiz — all in one place.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Krishna Ayurved & Panchkarma Centre",
    description:
      "Rooted in Tradition, Guided by Science. Book consultations & shop Ayurvedic products.",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
};

// ─── Root Layout ──────────────────────────────────────────────────────────────
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfairDisplay.variable} font-body antialiased bg-ivory text-foreground`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
