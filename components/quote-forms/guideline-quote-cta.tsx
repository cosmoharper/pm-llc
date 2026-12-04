import Link from "next/link"

/** Guidelines pages → "Request a Quote" on the matching vendor page (opens that vendor's form modal). */
export function GuidelineQuoteCta({ vendor, slug, blurb }: { vendor: string; slug: string; blurb: string }) {
  return (
    <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-[#367CA4] bg-gray-50 px-5 py-4">
      <p className="text-[#1a1a1a]">
        <span className="font-bold">{vendor}</span> — {blurb}
      </p>
      <Link
        href={`/line-card/${slug}#quote`}
        className="shrink-0 inline-block bg-[#367CA4] hover:bg-[#2d6a8f] text-white font-bold px-6 py-3 transition-colors text-center"
      >
        Request a Quote
      </Link>
    </div>
  )
}
