import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { siteName, siteUrl } from "@/lib/site";

const title = "Best Local AI Hardware for Your Budget";
const description =
  "Set a budget and get the best hardware to run local LLMs, ranked by real performance, with the models each build runs and honest math on when the cloud wins.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: title,
  url: `${siteUrl}/build`,
  description,
  applicationCategory: "UtilityApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/build" },
  openGraph: {
    type: "website",
    siteName,
    title: `${title} | ${siteName}`,
    description,
    url: "/build",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function BuildLayout({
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
