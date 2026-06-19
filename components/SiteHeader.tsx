"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/build", label: "Build" },
  { href: "/run", label: "Can I run it?" },
  { href: "/worth-it", label: "Worth it?" },
  { href: "/evals", label: "Evals" },
  { href: "/blog", label: "Blog" },
  { href: "/videos", label: "Videos" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[var(--rule)] bg-[var(--background)]/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-semibold text-[var(--foreground)] tracking-tight hover:opacity-80 transition-opacity"
          >
            LLM Hardware Checker
          </Link>
          <nav className="hidden sm:flex items-center gap-6 text-sm">
            {navItems.map(({ href, label }) => {
              const isActive = pathname === href || pathname?.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`transition-colors ${
                    isActive
                      ? "text-[var(--foreground)] font-medium"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
