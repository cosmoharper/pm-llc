"use client"

import { useCallback, useEffect, useRef } from "react"
import { HONEYPOT_FIELD, type BotProof } from "@/lib/bot-protection"

/**
 * Client half of the form bot protection (see lib/bot-protection.ts).
 *
 *   const guard = useBotGuard()
 *   …render {guard.fields} inside the <form>…
 *   on submit: send `await guard.getProof()` with the payload, then call guard.reset() afterwards.
 *
 * Turnstile only loads when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. It runs in "interaction-only"
 * mode: invisible for most visitors, a checkbox challenge only when Cloudflare is unsure.
 */

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
const TOKEN_WAIT_MS = 8000

let scriptPromise: Promise<void> | null = null
function loadTurnstile(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"))
  if (window.turnstile) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script")
      s.src = SCRIPT_SRC
      s.async = true
      s.defer = true
      s.onload = () => resolve()
      s.onerror = () => {
        scriptPromise = null
        reject(new Error("Turnstile failed to load"))
      }
      document.head.appendChild(s)
    })
  }
  return scriptPromise
}

export function useBotGuard() {
  const startedAt = useRef(0)
  const honeypotRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  const token = useRef("")
  const waiters = useRef<((t: string) => void)[]>([])

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  useEffect(() => {
    if (!SITE_KEY) return
    let cancelled = false
    loadTurnstile()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return
        widgetId.current = window.turnstile.render(containerRef.current, {
          sitekey: SITE_KEY,
          appearance: "interaction-only",
          callback: (t: string) => {
            token.current = t
            waiters.current.splice(0).forEach((w) => w(t))
          },
          "expired-callback": () => {
            token.current = ""
          },
          "error-callback": () => {
            token.current = ""
          },
        })
      })
      .catch((err) => console.error(err))
    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [])

  /** Proof to send with the submission. Waits briefly for a Turnstile token if one is pending. */
  const getProof = useCallback(async (): Promise<BotProof> => {
    let t = token.current
    if (SITE_KEY && !t) {
      t = await new Promise<string>((resolve) => {
        const timer = setTimeout(() => resolve(""), TOKEN_WAIT_MS)
        waiters.current.push((v) => {
          clearTimeout(timer)
          resolve(v)
        })
      })
    }
    return { hp: honeypotRef.current?.value ?? "", t: startedAt.current, token: t || undefined }
  }, [])

  /** Call after every submit attempt (tokens are single-use). Pass true after a successful submit. */
  const reset = useCallback((submitted = false) => {
    token.current = ""
    if (submitted) startedAt.current = Date.now()
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current)
  }, [])

  const fields = (
    <>
      {/* Honeypot: hidden from people and screen readers; bots that fill it are dropped. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Website
          <input ref={honeypotRef} type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      {SITE_KEY && <div ref={containerRef} className="empty:hidden" />}
    </>
  )

  return { fields, getProof, reset }
}
