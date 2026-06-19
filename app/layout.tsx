import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { JetBrains_Mono, Outfit } from "next/font/google";
import { ToastProvider } from "@/components/ToastProvider";
import { JsonLd } from "@/components/JsonLd";
import { siteUrl, siteName, siteTagline, siteDescription } from "@/lib/site";
import "./globals.css";

// GA4 measurement ID. Override per-env with NEXT_PUBLIC_GA_ID if needed.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-KNFT2BHK44";

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      url: siteUrl,
      description: siteDescription,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Pithos Labs",
      url: siteUrl,
    },
  ],
};

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — ${siteTagline}`,
    template: `%s — ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "LLM",
    "local AI",
    "local LLM",
    "large language models",
    "run LLM locally",
    "what hardware to run AI",
    "GPU",
    "VRAM",
    "RTX 5090",
    "RTX 4090",
    "Mac Studio",
    "Apple silicon",
    "DGX Spark",
    "Ollama",
    "GLM",
    "Llama",
    "Qwen",
    "DeepSeek",
    "model compatibility",
    "hardware checker",
    "inference",
    "quantization",
    "tokens per second",
    "local AI vs cloud",
  ],
  authors: [{ name: "Pithos Labs" }],
  creator: "Pithos Labs",
  openGraph: {
    type: "website",
    siteName,
    title: `${siteName} — ${siteTagline}`,
    description: siteDescription,
    url: siteUrl,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  // Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the token from Search Console's
  // "HTML tag" verification method. Omitted from output when unset.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${outfit.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <JsonLd data={siteJsonLd} />
        <ToastProvider>{children}</ToastProvider>
        <Analytics />
        {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
      </body>
    </html>
  );
}
