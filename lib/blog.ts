import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import html from "remark-html";

const POSTS_DIR = path.join(process.cwd(), "content", "blog");

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
}

export interface Post extends PostMeta {
  contentHtml: string;
}

async function readPostFile(filename: string) {
  const slug = filename.replace(/\.md$/, "");
  const raw = await fs.readFile(path.join(POSTS_DIR, filename), "utf8");
  return { slug, data: matter(raw) };
}

function toMeta(slug: string, frontmatter: Record<string, unknown>): PostMeta {
  return {
    slug,
    title: String(frontmatter.title ?? slug),
    description: String(frontmatter.description ?? ""),
    date: String(frontmatter.date ?? ""),
  };
}

export async function getAllPosts(): Promise<PostMeta[]> {
  let entries: string[];
  try {
    entries = await fs.readdir(POSTS_DIR);
  } catch {
    return [];
  }

  const files = entries.filter((f) => f.endsWith(".md"));
  const posts = await Promise.all(
    files.map(async (f) => {
      const { slug, data } = await readPostFile(f);
      return toMeta(slug, data.data);
    })
  );

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    const { data } = await readPostFile(`${slug}.md`);
    const processed = await remark()
      .use(remarkGfm)
      .use(html, { sanitize: false })
      .process(data.content);
    return {
      ...toMeta(slug, data.data),
      contentHtml: processed.toString(),
    };
  } catch {
    return null;
  }
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
