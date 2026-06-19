import { randomUUID, randomBytes } from "node:crypto";
import { withDb, readDb } from "./store";
import { WatchRecord } from "./types";

function nowIso(): string {
  return new Date().toISOString();
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export interface CreateWatchInput {
  email: string;
  buildId: string;
  budgetUsd?: number | null;
  targetPriceUsd?: number | null;
  wantsPro?: boolean;
  wouldPayUsd?: number | null;
}

// Upsert by (email, buildId): re-watching the same build updates it rather
// than creating duplicates.
export async function createOrUpdateWatch(
  input: CreateWatchInput
): Promise<WatchRecord> {
  const email = normalizeEmail(input.email);
  const wantsPro = Boolean(input.wantsPro);

  return withDb((db) => {
    const existing = db.watches.find(
      (w) => w.email === email && w.buildId === input.buildId
    );

    if (existing) {
      existing.budgetUsd = input.budgetUsd ?? existing.budgetUsd;
      existing.targetPriceUsd = input.targetPriceUsd ?? existing.targetPriceUsd;
      existing.wantsPro = wantsPro || existing.wantsPro;
      existing.wouldPayUsd = input.wouldPayUsd ?? existing.wouldPayUsd;
      existing.tier = existing.tier === "pro" || wantsPro ? existing.tier : "free";
      existing.status = "active";
      existing.updatedAt = nowIso();
      return existing;
    }

    const record: WatchRecord = {
      id: randomUUID(),
      email,
      buildId: input.buildId,
      budgetUsd: input.budgetUsd ?? null,
      targetPriceUsd: input.targetPriceUsd ?? null,
      tier: "free",
      wantsPro,
      wouldPayUsd: input.wouldPayUsd ?? null,
      status: "active",
      unsubToken: `unsub_${randomUUID()}_${randomBytes(6).toString("hex")}`,
      lastNotifiedBuildId: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    db.watches.push(record);
    return record;
  });
}

export async function listActiveWatches(): Promise<WatchRecord[]> {
  const db = await readDb();
  return db.watches.filter((w) => w.status === "active");
}

export async function markNotified(
  watchId: string,
  notifiedBuildId: string
): Promise<void> {
  await withDb((db) => {
    const w = db.watches.find((x) => x.id === watchId);
    if (w) {
      w.lastNotifiedBuildId = notifiedBuildId;
      w.updatedAt = nowIso();
    }
  });
}

export async function unsubscribeByToken(token: string): Promise<boolean> {
  return withDb((db) => {
    const w = db.watches.find((x) => x.unsubToken === token);
    if (!w) return false;
    w.status = "unsubscribed";
    w.updatedAt = nowIso();
    return true;
  });
}
