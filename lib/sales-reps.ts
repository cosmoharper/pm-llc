export type SalesRep = { name: string; phone: string; email: string }

// Headshot images for sales reps
export const repHeadshots: Record<string, string> = {
  "Sam Shellabarger": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/sam-i3JSTCLzgzL4IBfixxXRhg0BFfoWWm.png",
  "Luke Miller": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/luke-rKw6co7gpGkMPzwe5OtrBPs2nuFV2K.png",
  "Allen Reeves": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/allen-iY7cohAQ2dJiFTX4CfWRTqgUMPDJF8.png",
  "John Greer": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/john-TYeMcYo6dgEmrpjfYYrHbYXrfiHF6i.png",
  "Chuck Thiele, Jr.": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/chuck-kPZMLv3nwirxAKKPQ4qXWmZG1w24T1.png",
  "Charles Husain": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Charles%20at%20PM%20LLC-s37gwQt73yu1fDXJEZSjbco6S5SKsq.jpg",
  // Placeholder for reps without headshots
  "default": "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/rick-astley-mzJehpKLE9wLuvUBXMPy383iFMusz0.webp" // Rick Astley placeholder
}

export type SalesRegion = { name: string; reps: SalesRep[] }

const sam: SalesRep = { name: "Sam Shellabarger", phone: "(615) 771-0014 x101", email: "sam@pm-llc.net" }
const luke: SalesRep = { name: "Luke Miller", phone: "(864) 434-0596", email: "luke@pm-llc.net" }
const allen: SalesRep = { name: "Allen Reeves", phone: "(828) 464-2501", email: "allen@pm-llc.net" }
const charles: SalesRep = { name: "Charles Husain", phone: "(336) 749-9107", email: "chas@pm-LLC.net" }
const john: SalesRep = { name: "John Greer", phone: "(678) 792-3470", email: "john@pm-llc.net" }
const chuck: SalesRep = { name: "Chuck Thiele, Jr.", phone: "(205) 767-7550", email: "chuck@pm-llc.net" }

/** Regional sales coverage. Shared by the Contact page and quote-form email routing. */
export const salesRegions: SalesRegion[] = [
  { name: "Tennessee", reps: [sam] },
  { name: "South Carolina", reps: [luke] },
  { name: "North Carolina", reps: [allen, charles] },
  { name: "Georgia", reps: [john, chuck, luke] },
  { name: "Alabama", reps: [chuck] },
  { name: "Mississippi", reps: [chuck] },
]

/** Reps covering a state (full name, e.g. "Georgia"). Empty when the office handles it directly. */
export function getRepsForState(state: string | undefined | null): SalesRep[] {
  if (!state) return []
  const region = salesRegions.find((r) => r.name.toLowerCase() === state.trim().toLowerCase())
  return region ? region.reps : []
}

/**
 * Recipients for a form submission: the primary inbox plus every rep covering the customer's state
 * (deduped, case-insensitive). States without a rep go to the primary inbox only.
 */
export function recipientsForState(primary: string, state: string | undefined | null) {
  const reps = getRepsForState(state)
  const seen = new Set<string>()
  const to = [primary, ...reps.map((r) => r.email)].filter((e) => {
    const k = e.toLowerCase()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  return { to, repNames: reps.map((r) => r.name) }
}

export type RepWithStates = SalesRep & { states: string[]; headshot?: string }

/** Each regional rep once, with every state they cover (in region order). */
export function repsWithStates(): RepWithStates[] {
  const byName = new Map<string, RepWithStates>()
  for (const region of salesRegions) {
    for (const rep of region.reps) {
      const existing = byName.get(rep.name)
      if (existing) existing.states.push(region.name)
      else byName.set(rep.name, { ...rep, states: [region.name], headshot: repHeadshots[rep.name] })
    }
  }
  return [...byName.values()]
}
