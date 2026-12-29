import fs from "fs/promises";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getInitialPortfolioData } from "./seed";
import type { PortfolioData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "portfolio.db.json");
const SUPABASE_STATE_TABLE = "portfolio_state";
const SUPABASE_STATE_ID = "main";

let supabaseAdminClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseAdminClient) {
    supabaseAdminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
      process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
  }
  return supabaseAdminClient;
}

export function getStorageMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

async function readLocalDb(): Promise<PortfolioData> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as PortfolioData;
    if (!parsed || !parsed.profile) {
      throw new Error("Corrupted DB shape");
    }
    return parsed;
  } catch {
    const seed = getInitialPortfolioData();
    try {
      await writeLocalDb(seed);
    } catch {
      // Gracefully fall back to in-memory seed on read-only serverless filesystems (e.g. Vercel without Supabase)
    }
    return seed;
  }
}

async function writeLocalDb(data: PortfolioData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpFile, DB_FILE);
}

export async function readPortfolioDb(): Promise<PortfolioData> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from(SUPABASE_STATE_TABLE)
      .select("payload")
      .eq("id", SUPABASE_STATE_ID)
      .maybeSingle();

    if (!error && data?.payload) {
      return data.payload as PortfolioData;
    }

    const seed = getInitialPortfolioData();
    if (!error && !data) {
      await sb
        .from(SUPABASE_STATE_TABLE)
        .upsert({ id: SUPABASE_STATE_ID, payload: seed, updated_at: new Date().toISOString() });
    }
    return seed;
  }

  return readLocalDb();
}

export async function writePortfolioDb(data: PortfolioData): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from(SUPABASE_STATE_TABLE).upsert({
      id: SUPABASE_STATE_ID,
      payload: data,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      throw new Error(`Supabase write failed: ${error.message}`);
    }
    return;
  }

  await writeLocalDb(data);
}

export async function mutatePortfolioDb<T>(
  mutator: (draft: PortfolioData) => T | Promise<T>
): Promise<T> {
  const current = await readPortfolioDb();
  const result = await mutator(current);
  await writePortfolioDb(current);
  return result;
}
