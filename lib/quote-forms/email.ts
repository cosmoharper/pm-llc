import { requestTitle, type QuoteFormDefinition } from "./types"
import { findPart, tubePart, sticksForLength, type HpSystemBlock } from "./hp-parts"

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

const th = 'style="text-align:left;padding:6px 10px;border:1px solid #ddd;background:#f5f5f5;font-weight:600;"'
const td = 'style="padding:6px 10px;border:1px solid #ddd;vertical-align:top;"'
const h3 = 'style="margin:24px 0 8px;padding:6px 10px;background:#F9D85C;color:#1a1a1a;font-size:15px;"'

function wrap(title: string, body: string, footer: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1a1a;max-width:760px;">
<h2 style="margin:0 0 12px;">${escapeHtml(title)}</h2>
${body}
<hr style="margin-top:24px;border:none;border-top:1px solid #ddd;">
<p style="color:#666;font-size:12px;">${escapeHtml(footer)}</p>
</div>`
}

/** Email body for any schema-driven vendor form. Empty optional fields are omitted. */
export function renderSchemaFormEmail(
  def: QuoteFormDefinition,
  values: Record<string, string>,
  attachmentNames: Record<string, string>,
  repNames: string[],
) {
  const sections = def.sections
    .map((section) => {
      const rows = section.fields
        .map((field, i) => {
          const raw = field.kind === "file" ? attachmentNames[field.name] : values[field.name]
          if (!raw) return ""
          const label = `${section.numbered ? `(${i + 1}) ` : ""}${field.label}${field.unit ? ` (${field.unit})` : ""}`
          const shown = field.kind === "file" ? `${raw} (attached)` : raw
          return `<tr><th ${th} width="40%">${escapeHtml(label)}</th><td ${td}>${escapeHtml(shown).replace(/\n/g, "<br>")}</td></tr>`
        })
        .filter(Boolean)
        .join("")
      if (!rows) return ""
      return `<h3 ${h3}>${escapeHtml(section.title)}</h3><table style="border-collapse:collapse;width:100%;">${rows}</table>`
    })
    .join("")

  const routing = repNames.length
    ? `<p><strong>Routed to:</strong> ${escapeHtml(repNames.join(", "))}</p>`
    : ""

  return wrap(
    `${def.vendor} — ${requestTitle(def)}`,
    routing + sections,
    `Submitted from the ${def.vendor} page on the PM-LLC website.`,
  )
}

export type HpSubmission = {
  contact: Record<string, string>
  blocks: HpSystemBlock[]
  specialRequirements?: string
  attachmentNames?: string[]
}

export type HpResolvedLine = { part: string; description: string; qty: number }
export type HpResolvedBlock = { title: string; lengthNote?: string; lines: HpResolvedLine[] }

/**
 * Turn the customer's description picks into part numbers + quantities.
 * Unknown part numbers are dropped (the catalog is the source of truth); duplicate parts are summed.
 */
export function resolveHpBlocks(blocks: HpSystemBlock[]): HpResolvedBlock[] {
  return blocks.map((block, idx) => {
    const lines = new Map<string, HpResolvedLine>()
    const add = (part: string, description: string, qty: number) => {
      if (!qty || qty <= 0) return
      const existing = lines.get(part)
      if (existing) existing.qty += qty
      else lines.set(part, { part, description, qty })
    }

    let lengthNote: string | undefined
    const sticks = sticksForLength(Number(block.totalLengthFt))
    const tube = tubePart(block.size, block.material)
    if (tube && sticks > 0) {
      add(tube.part, tube.description, sticks)
      const ordered = sticks * 20
      lengthNote = `${block.totalLengthFt} ft requested → ${sticks} × 20 ft sticks (${ordered} ft)`
    }

    for (const item of block.items ?? []) {
      const p = findPart(block.size, item.part)
      const qty = Math.floor(Number(item.qty))
      if (p && qty > 0) add(p.part, p.description, qty)
    }

    return {
      title: `System ${idx + 1}: ${block.size}" OD ${block.material}`,
      lengthNote,
      lines: [...lines.values()],
    }
  })
}

export function renderHpEmail(sub: HpSubmission, resolved: HpResolvedBlock[], repNames: string[]) {
  const c = sub.contact
  const contactRows = [
    ["Company", c.company],
    ["Name", c.name],
    ["Email", c.email],
    ["Phone", c.phone],
    ["Street Address", c.streetAddress],
    ["State", c.state],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><th ${th} width="30%">${escapeHtml(k)}</th><td ${td}>${escapeHtml(v)}</td></tr>`)
    .join("")

  const blocks = resolved
    .map((b) => {
      const rows = b.lines.length
        ? b.lines
            .map(
              (l) =>
                `<tr><td ${td}><strong>${escapeHtml(l.part)}</strong></td><td ${td} align="right">${l.qty}</td><td style="padding:6px 10px;border:1px solid #ddd;vertical-align:top;color:#666;">${escapeHtml(l.description)}</td></tr>`,
            )
            .join("")
        : `<tr><td ${td} colspan="3"><em>No items selected</em></td></tr>`
      return `<h3 ${h3}>${escapeHtml(b.title)}</h3>
${b.lengthNote ? `<p style="margin:4px 0 8px;">${escapeHtml(b.lengthNote)}</p>` : ""}
<table style="border-collapse:collapse;width:100%;"><tr><th ${th}>Part #</th><th ${th}>Qty</th><th ${th}>Description</th></tr>${rows}</table>`
    })
    .join("")

  const special = sub.specialRequirements
    ? `<h3 ${h3}>Special Requirements</h3><p>${escapeHtml(sub.specialRequirements).replace(/\n/g, "<br>")}</p>`
    : ""

  const sketches = sub.attachmentNames?.length
    ? `<h3 ${h3}>Sketches / Layout Files</h3><p>${sub.attachmentNames.map((n) => `${escapeHtml(n)} (attached)`).join("<br>")}</p>`
    : ""

  const routing = repNames.length ? `<p><strong>Routed to:</strong> ${escapeHtml(repNames.join(", "))}</p>` : ""

  return wrap(
    "H-P Products — Vacuum Conveying Tubing Quote Request",
    `${routing}<h3 ${h3}>Customer Contact Information</h3><table style="border-collapse:collapse;width:100%;">${contactRows}</table>${blocks}${special}${sketches}`,
    "Submitted from the H-P Products page on the PM-LLC website.",
  )
}

export function renderConfirmationEmail(name: string, what: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1a1a;">
<h2>Thank you for contacting Plastics Machinery, LLC</h2>
<p>Dear ${escapeHtml(name)},</p>
<p>We have received your ${escapeHtml(what)} and your regional sales representative will be in touch shortly.</p>
<p>If you need immediate assistance, call us at <strong>(615) 771-0014</strong>.</p>
<br>
<p>Best regards,</p>
<p><strong>Plastics Machinery, LLC</strong><br>P.O. Box 2387<br>Brentwood, TN 37024<br>Phone: (615) 771-0014<br>Email: info@pm-llc.net</p>
</div>`
}
