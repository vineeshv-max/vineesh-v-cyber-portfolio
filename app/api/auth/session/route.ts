import { NextResponse } from "next/server";
import { getAdminSession, isAuthConfigured } from "@/lib/auth";
import { getStorageMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    authConfigured: isAuthConfigured(),
    storageMode: getStorageMode(),
  });
}
