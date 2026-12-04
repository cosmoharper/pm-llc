import Image from "next/image"
import Link from "next/link"
import { repsWithStates } from "@/lib/sales-reps"

/** Homepage: regional sales reps in a horizontal row (photo, name, states covered). */
export function SalesRepsSection() {
  const reps = repsWithStates()
  return (
    <section className="bg-white py-12 md:py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-[#1a1a1a] text-center mb-2">Regional Sales Representatives</h2>
        <p className="text-center text-gray-600 mb-10">
          Local experts across the Southeast.{" "}
          <Link href="/contact-plastics-machinery" className="text-[#367CA4] hover:underline">
            Contact us
          </Link>
        </p>

        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-10">
          {reps.map((rep) => (
            <li key={rep.name} className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden bg-gray-100 ring-4 ring-[#F9D85C] mb-4">
                {rep.headshot && (
                  <Image src={rep.headshot} alt={rep.name} fill sizes="128px" className="object-cover" />
                )}
              </div>
              <p className="font-bold text-[#1a1a1a]">{rep.name}</p>
              <p className="text-sm text-[#367CA4] font-semibold mt-1">{rep.states.join(" · ")}</p>
              <a href={`tel:${rep.phone.replace(/[^\d]/g, "").slice(0, 10)}`} className="text-sm text-gray-600 hover:text-[#1a1a1a] mt-2">
                {rep.phone}
              </a>
              <a href={`mailto:${rep.email}`} className="text-sm text-gray-600 hover:text-[#1a1a1a] break-all">
                {rep.email}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
