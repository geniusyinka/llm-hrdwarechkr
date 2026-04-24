import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { formatDate, getAllPosts, getPostBySlug } from "@/lib/blog";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date || undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-8"
        >
          ← Blog
        </Link>

        <article>
          <header className="mb-10">
            <time className="block text-xs text-[var(--muted-2)] tabular-nums font-mono uppercase tracking-wider mb-3">
              {formatDate(post.date)}
            </time>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--foreground)] leading-tight">
              {post.title}
            </h1>
            {post.description && (
              <p className="mt-4 text-lg text-[var(--muted)] leading-relaxed italic">
                {post.description}
              </p>
            )}
          </header>

          <div className="prose" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
