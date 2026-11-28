import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// Headlines & cinematic statements
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display-face", display: "swap" });
// Paragraphs, navigation, buttons, product descriptions
const body = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-body-face", display: "swap" });
// Technical labels, digital-twin and data readouts
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-face", display: "swap" });

const SITE = "https://chiwiq.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "CHIWIQ — Intelligence Without Limits",
    template: "%s · CHIWIQ",
  },
  description:
    "CHIWIQ builds intelligent systems that help people see further, act earlier and protect what matters. Home of CROP (retail) and CIRP (restaurants).",
  keywords: [
    "CHIWIQ",
    "CROP retail operating platform",
    "CIRP restaurant operating platform",
    "digital twins",
    "computer vision",
    "agentic AI",
    "Reality as an API",
  ],
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "CHIWIQ",
    title: "CHIWIQ — What if you knew before it happened?",
    description: "Intelligence that helps you protect what matters.",
    images: [{ url: "/assets/images/01-intelligent-world.jpg", width: 1280, height: 720 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CHIWIQ — Intelligence Without Limits",
    description: "What if you knew before it happened?",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0e0e0c",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "CHIWIQ",
      url: SITE,
      slogan: "Intelligence Without Limits",
      description:
        "An intelligent systems company connecting digital intelligence with physical reality.",
    },
    {
      "@type": "SoftwareApplication",
      name: "CROP",
      applicationCategory: "BusinessApplication",
      description: "Intelligent retail operating platform for sales, inventory and loss insight.",
      publisher: { "@type": "Organization", name: "CHIWIQ" },
    },
    {
      "@type": "SoftwareApplication",
      name: "CIRP",
      applicationCategory: "BusinessApplication",
      description:
        "Intelligent restaurant operating platform connecting kiosks, kitchen displays, ordering, cash management and business intelligence.",
      publisher: { "@type": "Organization", name: "CHIWIQ" },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-accent focus:text-accent-ink focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
