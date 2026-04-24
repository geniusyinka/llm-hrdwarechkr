import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "About",
  description:
    "A quick compatibility check for local large language models — pick your hardware and see what fits, with honest token-per-second estimates.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <header className="mb-10">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--foreground)]">
            About
          </h1>
          <p className="mt-4 text-lg text-[var(--muted)] leading-relaxed italic">
            A quick compatibility check for local large language models.
          </p>
        </header>

        <div className="prose">
          <p>
            Pick a device — or plug in custom specs — and see which models fit in
            memory, with token-per-second estimates grounded in the hardware that
            actually matters: memory bandwidth.
          </p>

          <h2>Why</h2>
          <p>
            Running LLMs locally is mostly a bandwidth problem, not a compute one.
            Most hardware comparisons make that unclear. This site tries to make it
            plain. The short version lives at{" "}
            <Link href="/blog/bandwidth-not-flops">Bandwidth, not FLOPS</Link>.
          </p>

          <h2>What&rsquo;s here</h2>
          <ul>
            <li>
              <strong>Preset devices</strong> — Apple silicon and NVIDIA GPUs with
              published memory and bandwidth figures.
            </li>
            <li>
              <strong>Custom rigs</strong> — plug in any memory and bandwidth pair
              and get the same analysis.
            </li>
            <li>
              <strong>Speed estimates</strong> — theoretical max token/sec adjusted
              by a ~0.6 efficiency factor. Real numbers shift with runtime, context
              length, and batch size.
            </li>
            <li>
              <strong>Install commands</strong> — copy the exact{" "}
              <code>ollama run</code> command for any compatible model.
            </li>
          </ul>

          <h2>Caveats</h2>
          <p>
            Estimates are not benchmarks. They&rsquo;re a first-pass filter. If a
            specific workload matters (long context, structured output, multiple
            users), run the model and measure.
          </p>

          <h2>Who</h2>
          <p>
            Built by{" "}
            <a
              href="https://github.com/pithoslabs"
              target="_blank"
              rel="noopener noreferrer"
            >
              Pithos Labs
            </a>
            . Source at{" "}
            <a
              href="https://github.com/pithoslabs/canirunthis"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/pithoslabs/canirunthis
            </a>
            . Feedback and pull requests welcome.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
