import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { DevDatabase } from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "dev-db.json");
const TMP_PATH = path.join(DB_DIR, "dev-db.tmp.json");

const EMPTY_DB: DevDatabase = {
  users: [],
  organizations: [],
  members: [],
  sessions: [],
  workspaces: [],
  scenarios: [],
  recommendations: [],
  watches: [],
};

// Back-fill arrays added after a dev-db.json already existed on disk.
function withDefaults(db: Partial<DevDatabase>): DevDatabase {
  return { ...EMPTY_DB, ...db };
}

async function ensureDbFile(): Promise<void> {
  await mkdir(DB_DIR, { recursive: true });
  try {
    await readFile(DB_PATH, "utf8");
  } catch {
    await writeFile(DB_PATH, JSON.stringify(EMPTY_DB, null, 2), "utf8");
  }
}

export async function readDb(): Promise<DevDatabase> {
  await ensureDbFile();
  const raw = await readFile(DB_PATH, "utf8");
  return withDefaults(JSON.parse(raw) as Partial<DevDatabase>);
}

export async function writeDb(db: DevDatabase): Promise<void> {
  await ensureDbFile();
  await writeFile(TMP_PATH, JSON.stringify(db, null, 2), "utf8");
  await rename(TMP_PATH, DB_PATH);
}

export async function withDb<T>(
  mutator: (db: DevDatabase) => T | Promise<T>
): Promise<T> {
  const db = await readDb();
  const result = await mutator(db);
  await writeDb(db);
  return result;
}
