import { Resend } from "resend"
import { NextResponse } from "next/server"
import { quoteForms } from "@/lib/quote-forms/definitions"
import { MAX_UPLOAD_BYTES, requestTitle } from "@/lib/quote-forms/types"
import { recipientsForState } from "@/lib/sales-reps"
import { checkBot, clientIp, type BotProof } from "@/lib/bot-protection"
import { HP_SIZES, HP_MATERIALS, type HpSystemBlock } from "@/lib/quote-forms/hp-parts"
import {
  renderSchemaFormEmail,
  renderHpEmail,
  renderConfirmationEmail,
  resolveHpBlocks,
  type HpSubmission,
} from "@/lib/quote-forms/email"

const CONTACT_REQUIRED = ["company", "name", "email", "phone", "state"] as const
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

/** Office inbox + regional reps for the customer's state. */
function recipientsFor(state: string) {
  return recipientsForState(process.env.QUOTE_FORM_EMAIL || "office@pm-llc.net", state)
}

async function send(opts: {
  to: string[]
  subject: string
  html: string
  replyTo: string
  customerEmail: string
  customerName: string
  what: string
  attachments?: { filename: string; content: Buffer }[]
}) {
  // Local testing: log instead of sending (never set this in Vercel).
  if (process.env.QUOTE_FORM_DRY_RUN === "1") {
    console.log("[quote-form dry run]", JSON.stringify({ to: opts.to, subject: opts.subject, attachments: opts.attachments?.map((a) => a.filename) }))
    console.log("[quote-form dry run html]", opts.html)
    return true
  }

  const resend = new Resend(process.env.RESEND_API_KEY)
  const from = process.env.RESEND_FROM_EMAIL || "noreply@pm-llc.net"

  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    replyTo: opts.replyTo,
    attachments: opts.attachments,
  })
  if (error) {
    console.error("Quote form notification failed:", error)
    return false
  }

  // Confirmation to the customer is best-effort.
  const confirm = await resend.emails.send({
    from,
    to: opts.customerEmail,
    subject: "Thank you for contacting Plastics Machinery, LLC",
    html: renderConfirmationEmail(opts.customerName, opts.what),
  })
  if (confirm.error) console.error("Quote form confirmation failed:", confirm.error)
  return true
}

function validateContact(contact: Record<string, string>): string | null {
  for (const key of CONTACT_REQUIRED) {
    if (!contact[key]?.trim()) return "Please complete all required contact fields."
  }
  if (!EMAIL_RE.test(contact.email)) return "Please enter a valid email address."
  return null
}

export async function POST(request: Request) {
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return bad("Invalid submission.")
  }

  const formId = String(form.get("formId") || "")
  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(String(form.get("payload") || "{}"))
  } catch {
    return bad("Invalid submission.")
  }

  let proof: BotProof | undefined
  try {
    proof = JSON.parse(String(form.get("bot") || "{}"))
  } catch {
    proof = undefined
  }
  const verdict = await checkBot(proof, clientIp(request))
  if (!verdict.ok) {
    console.warn(`[quote-form] blocked ${formId}: ${verdict.reason}`)
    // Silent drops look like success so bots don't learn what tripped them.
    return verdict.silent ? NextResponse.json({ success: true }) : bad(verdict.message)
  }

  try {
    if (formId === "hp-tubing") return await handleHp(payload, form)
    return await handleSchemaForm(formId, payload, form)
  } catch (err) {
    console.error("Quote form error:", err)
    return bad("Internal server error", 500)
  }
}

async function handleSchemaForm(formId: string, payload: Record<string, unknown>, form: FormData) {
  const def = quoteForms[formId]
  if (!def) return bad("Unknown form.")

  const values: Record<string, string> = {}
  const attachments: { filename: string; content: Buffer }[] = []
  const attachmentNames: Record<string, string> = {}
  let totalBytes = 0

  for (const section of def.sections) {
    for (const field of section.fields) {
      if (field.kind === "file") {
        const file = form.get(field.name)
        if (file && typeof file !== "string" && file.size > 0) {
          totalBytes += file.size
          if (totalBytes > MAX_UPLOAD_BYTES) return bad("Attachments are too large (4 MB total maximum).")
          attachments.push({ filename: file.name, content: Buffer.from(await file.arrayBuffer()) })
          attachmentNames[field.name] = file.name
        } else if (field.required) {
          return bad(`${field.label} is required.`)
        }
        continue
      }
      const v = typeof payload[field.name] === "string" ? (payload[field.name] as string).trim() : ""
      if (field.required && !v) return bad(`${field.label} is required.`)
      if (v && field.options && (field.kind === "select" || field.kind === "radio") && !field.options.includes(v)) {
        return bad(`Invalid choice for ${field.label}.`)
      }
      if (v) values[field.name] = v.slice(0, 5000)
    }
  }

  const contactError = validateContact(values)
  if (contactError) return bad(contactError)

  const { to, repNames } = recipientsFor(values.state)
  const ok = await send({
    to,
    subject: `${def.vendor} ${requestTitle(def)} — ${values.company} (${values.state})`,
    html: renderSchemaFormEmail(def, values, attachmentNames, repNames),
    replyTo: values.email,
    customerEmail: values.email,
    customerName: values.name,
    what: `${def.vendor} ${requestTitle(def).toLowerCase()}`,
    attachments: attachments.length ? attachments : undefined,
  })
  return ok ? NextResponse.json({ success: true }) : bad("Failed to send email", 500)
}

const MAX_SKETCHES = 3

async function handleHp(payload: Record<string, unknown>, form: FormData) {
  const rawContact = (payload.contact ?? {}) as Record<string, unknown>
  const contact: Record<string, string> = {}
  for (const k of [...CONTACT_REQUIRED, "streetAddress"]) {
    if (typeof rawContact[k] === "string") contact[k] = (rawContact[k] as string).trim().slice(0, 500)
  }
  const contactError = validateContact(contact)
  if (contactError) return bad(contactError)

  const rawBlocks = Array.isArray(payload.blocks) ? payload.blocks.slice(0, 20) : []
  const blocks: HpSystemBlock[] = rawBlocks
    .filter(
      (b: any) => b && HP_SIZES.includes(b.size) && HP_MATERIALS.includes(b.material),
    )
    .map((b: any) => ({
      size: b.size,
      material: b.material,
      totalLengthFt: Math.max(0, Number(b.totalLengthFt) || 0),
      items: Array.isArray(b.items)
        ? b.items.slice(0, 200).map((i: any) => ({ part: String(i?.part ?? ""), qty: Number(i?.qty) || 0 }))
        : [],
    }))
  if (!blocks.length) return bad("Please add at least one tubing size and material.")

  const resolved = resolveHpBlocks(blocks)
  const special = typeof payload.specialRequirements === "string" ? payload.specialRequirements.slice(0, 5000) : ""
  if (!resolved.some((b) => b.lines.length) && !special.trim() && !form.getAll("sketch").some((f) => typeof f !== "string" && f.size > 0)) {
    return bad("Please enter a tubing length or at least one item quantity.")
  }

  // Optional hand sketches / layout photos (field "sketch", up to 3, 4 MB total)
  const sketches = form.getAll("sketch").filter((f): f is File => typeof f !== "string" && f.size > 0)
  if (sketches.length > MAX_SKETCHES) return bad(`Please attach no more than ${MAX_SKETCHES} files.`)
  const totalBytes = sketches.reduce((n, f) => n + f.size, 0)
  if (totalBytes > MAX_UPLOAD_BYTES) return bad("Attachments are too large (4 MB total maximum).")
  const attachments = await Promise.all(
    sketches.map(async (f) => ({ filename: f.name, content: Buffer.from(await f.arrayBuffer()) })),
  )

  const sub: HpSubmission = {
    contact,
    blocks,
    specialRequirements: special,
    attachmentNames: attachments.map((a) => a.filename),
  }
  const { to, repNames } = recipientsFor(contact.state)
  const ok = await send({
    to,
    subject: `H-P Products Tubing Quote Request — ${contact.company} (${contact.state})`,
    html: renderHpEmail(sub, resolved, repNames),
    replyTo: contact.email,
    customerEmail: contact.email,
    customerName: contact.name,
    what: "H-P Products vacuum conveying quote request",
    attachments: attachments.length ? attachments : undefined,
  })
  return ok ? NextResponse.json({ success: true }) : bad("Failed to send email", 500)
}
