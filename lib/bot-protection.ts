/**
 * Server-side spam/bot checks shared by /api/quote-form and /api/send-email.
 *
 * Layers (cheapest first):
 *  1. Honeypot: a hidden "website" field humans never see. Bots that fill it are dropped silently.
 *  2. Timing: submissions faster than MIN_FILL_MS after the form rendered are rejected.
 *  3. Cloudflare Turnstile (CAPTCHA alternative, usually invisible): enforced only when
 *     TURNSTILE_SECRET_KEY is set (and NEXT_PUBLIC_TURNSTILE_SITE_KEY on the client).
 */

export const HONEYPOT_FIELD = "website"
export const MIN_FILL_MS = 3000

export type BotProof = {
  /** Honeypot value — must be empty */
  hp?: string
  /** ms timestamp when the form was rendered */
  t?: number | string
  /** Turnstile response token */
  token?: string
}

export type BotVerdict =
  | { ok: true }
  /** silent: respond as if it succeeded, but send nothing (don't tip off bots) */
  | { ok: false; silent: true; reason: string }
  | { ok: false; silent: false; reason: string; message: string }

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

export async function checkBot(proof: BotProof | undefined, ip?: string | null): Promise<BotVerdict> {
  const p = proof ?? {}

  if (typeof p.hp === "string" && p.hp.trim() !== "") {
    return { ok: false, silent: true, reason: "honeypot" }
  }

  const started = Number(p.t)
  if (!Number.isFinite(started) || started <= 0) {
    // Missing timestamp = request didn't come from our form (scripted POST).
    return { ok: false, silent: true, reason: "no-timestamp" }
  }
  if (Date.now() - started < MIN_FILL_MS) {
    return {
      ok: false,
      silent: false,
      reason: "too-fast",
      message: "That was quick! Please wait a moment and submit again.",
    }
  }

  const secret = process.env.TURNSTILE_SECRET_KEY
  if (secret) {
    if (!p.token) {
      return { ok: false, silent: false, reason: "no-token", message: "Please complete the verification check." }
    }
    try {
      const body = new URLSearchParams({ secret, response: p.token })
      if (ip) body.set("remoteip", ip)
      const res = await fetch(TURNSTILE_VERIFY_URL, { method: "POST", body })
      const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] }
      if (!data.success) {
        return {
          ok: false,
          silent: false,
          reason: `turnstile:${(data["error-codes"] ?? []).join(",")}`,
          message: "Verification failed. Please try again.",
        }
      }
    } catch (err) {
      // Fail open if Cloudflare is unreachable, so real leads aren't lost; honeypot/timing still applied.
      console.error("Turnstile verification error:", err)
    }
  }

  return { ok: true }
}

/** Best-effort client IP from Vercel/proxy headers (passed to Turnstile). */
export function clientIp(request: Request): string | null {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null
  )
}
