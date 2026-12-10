import crypto from "crypto";

export const AUTH_COOKIE_NAME = "n23_auth";

function getSecret(): string {
  return process.env.AUTH_COOKIE_SECRET || "n23-nadia-default-secret-10dec2003";
}

function getAcceptedPasscodes(): string[] {
  const raw = process.env.SITE_PASSCODE || "pisang";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function normalizeGuess(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isPasscodeValid(guess: string): boolean {
  const normalized = normalizeGuess(guess);
  if (!normalized) return false;
  const accepted = getAcceptedPasscodes();
  return accepted.some((code) => {
    const a = Buffer.from(normalized);
    const b = Buffer.from(code);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  });
}

export function createAuthToken(): string {
  const payload = "nadia-23-unlocked";
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAuthToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = createAuthToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
