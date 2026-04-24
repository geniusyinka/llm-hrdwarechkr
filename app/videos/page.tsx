import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Walkthroughs and demos for running large language models locally.",
  alternates: { canonical: "/videos" },
  robots: { index: false, follow: true },
};

export default function VideosPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--foreground)]">
          Videos
        </h1>
        <p className="mt-4 text-[var(--muted)] italic max-w-2xl">
          — Forthcoming.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
