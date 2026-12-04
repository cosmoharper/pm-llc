export type FieldKind =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "state"
  | "file"

export type FormField = {
  name: string
  label: string
  kind: FieldKind
  required?: boolean
  options?: string[]
  /** Unit hint shown after the label, e.g. "tons", "°F" */
  unit?: string
  placeholder?: string
  help?: string
  /** Take the full row in multi-column sections */
  full?: boolean
  /** For file inputs */
  accept?: string
}

export type FormSection = {
  title: string
  description?: string
  /** Optional numbered list style (e.g. Sepro "Info to submit robot RFQ") */
  numbered?: boolean
  /** Override column count; defaults to 2 */
  columns?: 1 | 2
  fields: FormField[]
}

export type QuoteFormDefinition = {
  /** Stable id, posted to /api/quote-form */
  id: string
  title: string
  vendor: string
  intro?: string
  sections: FormSection[]
  submitLabel?: string
}

/** Contact block shared by every vendor form. Contact is the only always-required section. */
export const contactSection: FormSection = {
  title: "Your Information",
  fields: [
    { name: "company", label: "Company Name", kind: "text", required: true },
    { name: "name", label: "First & Last Name", kind: "text", required: true },
    { name: "email", label: "E-mail", kind: "email", required: true },
    { name: "phone", label: "Phone Number", kind: "tel", required: true },
    {
      name: "state",
      label: "State",
      kind: "state",
      required: true,
      help: "Used to route your request to your regional sales rep.",
    },
  ],
}

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024 // Vercel serverless request bodies cap at ~4.5 MB

/** "Robot Sizing" → "Robot Sizing Request"; "Quote Request" stays as is. */
export function requestTitle(def: QuoteFormDefinition) {
  return /request$/i.test(def.title) ? def.title : `${def.title} Request`
}
