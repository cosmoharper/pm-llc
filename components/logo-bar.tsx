import Image from "next/image"
import Link from "next/link"
import { brands } from "@/lib/brands"

/** Homepage: Line Card brands as a clickable logo bar. */
export function LogoBar() {
  return (
    <section aria-labelledby="logo-bar-heading" className="bg-white border-b border-gray-200 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 id="logo-bar-heading" className="text-center text-xs font-bold uppercase tracking-widest text-gray-500 mb-6">
          Our Line Card
        </h2>
        <ul className="grid grid-cols-3 md:grid-cols-5 justify-items-center items-center gap-x-4 md:gap-x-8 gap-y-4 md:gap-y-6 max-w-5xl mx-auto">
          {brands.map((brand) => (
            <li key={brand.slug}>
              <Link
                href={`/line-card/${brand.slug}`}
                aria-label={brand.name}
                title={brand.name}
                className="group flex items-center justify-center h-12 w-24 md:h-14 md:w-36 transition"
              >
                {brand.barLogo ? (
                  <span className="relative block w-full h-full grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition">
                    <Image src={brand.barLogo} alt={`${brand.name} logo`} fill sizes="144px" className="object-contain" />
                  </span>
                ) : (
                  // Text wordmark until official logo artwork is added (Brand.barLogo)
                  <span className="text-center font-extrabold uppercase leading-tight tracking-wide text-xs md:text-base text-gray-500 group-hover:text-[#367CA4] transition-colors">
                    {brand.name}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
