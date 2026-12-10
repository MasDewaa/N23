import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, createAuthToken, isPasscodeValid } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const passcode = typeof body?.passcode === "string" ? body.passcode : "";

    if (!isPasscodeValid(passcode)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Hmm, bukan itu sayang — coba ingat-ingat lagi 😋",
        },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE_NAME, createAuthToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, message: "Request tidak valid" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
