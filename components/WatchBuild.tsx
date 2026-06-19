"use client";

import { useState } from "react";
import { PRO_FEATURES, proPriceLabel } from "@/lib/pricing";

interface WatchBuildProps {
  buildId: string;
  buildName: string;
  priceUSD: number;
  budgetUsd: number;
}

type Status = "idle" | "submitting" | "done" | "error";

export function WatchBuild({
  buildId,
  buildName,
  priceUSD,
  budgetUsd,
}: WatchBuildProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [wantsPro, setWantsPro] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/watch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          buildId,
          budgetUsd,
          targetPriceUsd: targetPrice ? Number(targetPrice) : undefined,
          wantsPro,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Something went wrong.");
      }
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="mt-3 rounded-lg border border-[var(--rule)] bg-[var(--surface-sunken)] p-3 text-sm text-[var(--foreground)]">
        ✓ Watching <span className="font-medium">{buildName}</span>.
        {wantsPro
          ? " You're on the Pro early list — we'll email you to activate."
          : " We'll email you when a better pick appears in your budget."}
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 w-full pill rounded-lg px-4 py-2.5 text-sm font-medium hover:border-[var(--foreground)]"
      >
        Watch this build
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="mt-3 rounded-lg border border-[var(--rule)] bg-[var(--surface-sunken)] p-3 space-y-3"
    >
      <p className="text-sm text-[var(--muted)]">
        Get emailed when a better-value build appears in your budget, or a part
        here drops in price.
      </p>

      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@email.com"
        className="w-full input-dark rounded-lg px-3 py-2 text-sm"
      />

      <input
        type="number"
        inputMode="numeric"
        value={targetPrice}
        onChange={(e) => setTargetPrice(e.target.value)}
        placeholder={`Alert me below $${priceUSD.toLocaleString()} (optional)`}
        className="w-full input-dark rounded-lg px-3 py-2 text-sm"
      />

      {/* Pro upsell — captures pay-intent before checkout exists */}
      <label className="flex items-start gap-2.5 cursor-pointer rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-2.5">
        <input
          type="checkbox"
          checked={wantsPro}
          onChange={(e) => setWantsPro(e.target.checked)}
          className="mt-0.5 accent-[var(--accent)]"
        />
        <span className="text-xs leading-relaxed text-[var(--foreground)]">
          <span className="font-semibold">⚡ Upgrade to Pro · {proPriceLabel()}</span>
          <br />
          {PRO_FEATURES[0]}. {PRO_FEATURES[1]}.
        </span>
      </label>

      {status === "error" && (
        <p className="text-xs text-[var(--accent)]">{error}</p>
      )}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="flex-1 rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-sm font-medium text-[var(--background)] transition-colors hover:bg-[var(--accent)] disabled:opacity-60"
        >
          {status === "submitting" ? "Saving…" : "Watch it"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="pill rounded-lg px-3 py-2.5 text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
