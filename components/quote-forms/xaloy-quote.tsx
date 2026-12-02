"use client"

import { FileDown } from "lucide-react"
import { xaloyQuote } from "@/lib/quote-forms/definitions"
import { SchemaForm } from "./schema-form"

export const XALOY_DDS = [
  { label: "Injection Design Data Sheet", href: "/forms/xaloy-injection-design-data-sheet.pdf" },
  { label: "Extrusion Design Data Sheet", href: "/forms/xaloy-extrusion-design-data-sheet.pdf" },
]

export function XaloyDdsLinks() {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {XALOY_DDS.map((d) => (
        <a
          key={d.href}
          href={d.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 border-2 border-gray-200 hover:border-[#367CA4] px-4 py-3 text-[#1a1a1a] font-semibold transition-colors"
        >
          <FileDown className="w-6 h-6 text-[#367CA4] shrink-0" />
          <span>
            {d.label}
            <span className="block text-xs font-normal text-gray-600">Fillable PDF — fill in, print, or attach below</span>
          </span>
        </a>
      ))}
    </div>
  )
}

/** Xaloy: the DDS sheets are too detailed for a web form, so offer fillable PDFs plus a default quote form. */
export function XaloyQuote() {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-[#1a1a1a]">
          Screw and barrel recommendations start with a Design Data Sheet. Download the one for your process, fill in
          as much as you can, and attach it below (or send it to your sales rep).
        </p>
        <XaloyDdsLinks />
      </section>
      <SchemaForm definition={xaloyQuote} />
    </div>
  )
}
