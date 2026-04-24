import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { formatDate, getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Notes on local LLMs, hardware tradeoffs, and practical inference benchmarks.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    title: "Blog",
    description:
      "Notes on local LLMs, hardware tradeoffs, and practical inference benchmarks.",
    url: "/blog",
  },
};

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <header className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--foreground)]">
            Blog
          </h1>
          <p className="mt-3 text-[var(--muted)] max-w-2xl">
            Notes on local LLMs, hardware tradeoffs, and what actually moves token-per-second numbers.
          </p>
        </header>

        {posts.length === 0 ? (
          <p className="text-[var(--muted)] italic">— No posts yet.</p>
        ) : (
          <ul className="divide-y divide-[var(--rule)]">
            {posts.map((post) => (
              <li key={post.slug} className="py-6 first:pt-0">
                <Link href={`/blog/${post.slug}`} className="group block">
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <h2 className="text-xl font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">
                      {post.title}
                    </h2>
                    <time className="shrink-0 text-xs text-[var(--muted-2)] tabular-nums font-mono">
                      {formatDate(post.date)}
                    </time>
                  </div>
                  {post.description && (
                    <p className="text-[var(--muted)] leading-relaxed">{post.description}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
