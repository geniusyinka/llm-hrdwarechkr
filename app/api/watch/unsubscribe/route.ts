import { unsubscribeByToken } from "@/lib/server/watches";

export const runtime = "nodejs";

// One-click unsubscribe target for email footers. Returns a tiny HTML page.
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const okUnsub = token ? await unsubscribeByToken(token) : false;

  const message = okUnsub
    ? "You're unsubscribed. We won't email you about watched builds anymore."
    : "That unsubscribe link is invalid or already used.";

  return new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <body style="font-family:system-ui,sans-serif;background:#efeae0;color:#0f0f0f;display:grid;place-items:center;min-height:100vh;margin:0">
      <div style="max-width:420px;padding:32px;text-align:center">
        <h1 style="font-size:20px;margin:0 0 8px">${okUnsub ? "Unsubscribed" : "Hmm"}</h1>
        <p style="color:#5c5c5c;line-height:1.6">${message}</p>
        <p style="margin-top:24px"><a href="/" style="color:#c8281c">Back to canirunthis</a></p>
      </div>
    </body>`,
    { headers: { "content-type": "text/html; charset=utf-8" } }
  );
}
