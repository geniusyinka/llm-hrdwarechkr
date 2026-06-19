import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteName, siteUrl } from "@/lib/site";

const title = "Is Local AI Worth It? Cost Calculator";
const description =
  "Buying a GPU vs paying for the cloud — calculate the real break-even for running local LLMs, including tokens generated, electricity, and years until it pays off.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: title,
  url: `${siteUrl}/worth-it`,
  description,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/worth-it" },
  openGraph: {
    type: "website",
    siteName,
    title: `${title} — ${siteName}`,
    description,
    url: "/worth-it",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function WorthItLayout({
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
