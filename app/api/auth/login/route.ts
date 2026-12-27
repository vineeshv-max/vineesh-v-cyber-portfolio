import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookieOptions,
  isAuthConfigured,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyAdminCredentials,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    if (!isAuthConfigured()) {
      return NextResponse.json(
        {
          error:
            "Admin authentication is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) in your environment.",
        },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }

    if (!verifyAdminCredentials(parsed.data.email, parsed.data.password)) {
      return NextResponse.json({ error: "Invalid administrator credentials." }, { status: 401 });
    }

    const token = signSessionToken(parsed.data.email);
    const res = NextResponse.json({ success: true, email: parsed.data.email.toLowerCase() });
    res.cookies.set(SESSION_COOKIE_NAME, token, buildSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication error." }, { status: 500 });
  }
}
