import { Build } from "@/lib/types";
import { siteUrl } from "@/lib/site";

// Resend over plain REST so we don't add an SDK dependency. If RESEND_API_KEY
// is unset, we no-op and log — the feature still works for capture, it just
// doesn't send. Set RESEND_API_KEY and RESEND_FROM in env to turn sending on.
const RESEND_API_KEY = process.env.RESEND_API_KEY ?? "";
const RESEND_FROM =
  process.env.RESEND_FROM ?? "canirunthis <onboarding@resend.dev>";

interface SendArgs {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendArgs): Promise<boolean> {
  if (!RESEND_API_KEY) {
    console.warn(`[email] RESEND_API_KEY unset — skipped send to ${to}: ${subject}`);
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ from: RESEND_FROM, to, subject, html }),
    });
    if (!res.ok) {
      console.error(`[email] Resend ${res.status}: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] send failed", err);
    return false;
  }
}

function unsubFooter(unsubToken: string): string {
  const url = `${siteUrl}/api/watch/unsubscribe?token=${unsubToken}`;
  return `<p style="margin-top:32px;font-size:12px;color:#8a857a">
    You're getting this because you asked us to watch a build on canirunthis.
    <a href="${url}" style="color:#8a857a">Unsubscribe</a>.
  </p>`;
}

function shell(body: string): string {
  return `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;color:#0f0f0f;line-height:1.6">${body}</div>`;
}

export async function sendWatchConfirmation(args: {
  to: string;
  build: Build;
  unsubToken: string;
  wantsPro: boolean;
}): Promise<boolean> {
  const { to, build, unsubToken, wantsPro } = args;
  const proLine = wantsPro
    ? `<p style="background:#faf3f2;border:1px solid #e9c9c5;padding:12px 14px;border-radius:8px">
        You're on the <strong>Pro early list</strong> — we'll email you to activate
        instant price-drop alerts when it launches.
      </p>`
    : "";

  return sendEmail({
    to,
    subject: `We're watching: ${build.name}`,
    html: shell(`
      <h2 style="font-size:20px;margin:0 0 8px">You're watching ${build.name}</h2>
      <p style="margin:0 0 16px;color:#5c5c5c">
        ${build.blurb}
      </p>
      <p style="margin:0 0 4px"><strong>$${build.priceUSD.toLocaleString()}</strong>
        · ${build.memoryGB}GB · ${build.memoryBandwidthGBs} GB/s</p>
      <p style="margin:16px 0">
        We'll email you when a better-value build appears in your budget, or a
        new model becomes runnable on this hardware.
      </p>
      ${proLine}
      <p style="margin:20px 0">
        <a href="${siteUrl}/build" style="color:#c8281c">See your full build list →</a>
      </p>
      ${unsubFooter(unsubToken)}
    `),
  });
}

export async function sendBetterPickAlert(args: {
  to: string;
  watched: Build;
  better: Build;
  budgetUsd: number | null;
  unsubToken: string;
}): Promise<boolean> {
  const { to, watched, better, budgetUsd, unsubToken } = args;
  const budgetLine = budgetUsd ? ` under $${budgetUsd.toLocaleString()}` : "";

  return sendEmail({
    to,
    subject: `A better pick than ${watched.name}${budgetLine}`,
    html: shell(`
      <h2 style="font-size:20px;margin:0 0 8px">There's a better build now</h2>
      <p style="margin:0 0 16px;color:#5c5c5c">
        Since you started watching <strong>${watched.name}</strong>, a stronger
        option appeared${budgetLine}.
      </p>
      <p style="margin:0 0 4px"><strong>${better.name}</strong> —
        $${better.priceUSD.toLocaleString()} · ${better.memoryGB}GB ·
        ${better.memoryBandwidthGBs} GB/s</p>
      <p style="margin:8px 0 16px;color:#5c5c5c">${better.blurb}</p>
      <p style="margin:20px 0">
        <a href="${siteUrl}/build" style="color:#c8281c">Compare them →</a>
      </p>
      ${unsubFooter(unsubToken)}
    `),
  });
}
