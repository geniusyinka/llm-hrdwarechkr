import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteName, siteUrl } from "@/lib/site";

const title = "Can I Run This Model Locally?";
const description =
  "Pick any open LLM — GLM, Llama, Qwen, DeepSeek — and see the cheapest, recommended, and fastest hardware to run it locally, with real tokens-per-second estimates.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: title,
  url: `${siteUrl}/run`,
  description,
  applicationCategory: "UtilityApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/run" },
  openGraph: {
    type: "website",
    siteName,
    title: `${title} — ${siteName}`,
    description,
    url: "/run",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RunLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd data={jsonLd} />
      {children}
    </>
  );
}
