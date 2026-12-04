/** Line Card brands. Shared by the Line Card page and the homepage logo bar. */
export type Brand = {
  name: string
  slug: string
  image: string
  /** Logo used as an overlay on the Line Card tile */
  logo: string
  /**
   * Official logo artwork for the homepage logo bar (dark/colored on a light background).
   * Leave unset until we have the real file: the bar then shows the brand name as a text wordmark.
   * Official artwork lives in /images/brands/logos/official: Shibaura, Graham and Xaloy SVGs from the vendors'
   * websites; Novatec, Rapid and DynaCon cut from PM's own line card PDF; Sepro from the client's vendor-logos folder.
   * The *.svg and 1024px *.jpg files directly in /images/brands/logos
   * are placeholders/look-alikes, not official logos.
   */
  barLogo?: string
  shortDescription: string
  hasLogoOverlay: boolean
}

export const brands: Brand[] = [
  {
    name: "Shibaura Machine",
    slug: "shibaura-machine",
    barLogo: "/images/brands/logos/official/shibaura.svg",
    image: "/images/brands/shibaura.jpg",
    logo: "/images/brands/logos/shibaura-logo.svg",
    shortDescription: "High precision electric and servo hydraulic molding machines",
    hasLogoOverlay: false,
  },
  {
    name: "Graham Engineering",
    slug: "graham-engineering",
    barLogo: "/images/brands/logos/official/graham.svg",
    image: "/images/brands/graham.jpg",
    logo: "/images/brands/logos/graham-logo.svg",
    shortDescription: "Stand-alone extruders, co-extruders and complete extrusion systems",
    hasLogoOverlay: false,
  },
  {
    name: "Xaloy",
    slug: "xaloy",
    barLogo: "/images/brands/logos/official/xaloy.svg",
    image: "/images/brands/xaloy.jpg",
    logo: "/images/brands/logos/xaloy-logo.svg",
    shortDescription: "Screws, barrels and front-end components for extrusion and injection",
    hasLogoOverlay: false,
  },
  {
    name: "Advantage Engineering",
    slug: "advantage-engineering",
    barLogo: "/images/brands/logos/advantage-logo.png",
    image: "/images/brands/advantage.jpg",
    logo: "/images/brands/logos/advantage-logo.png",
    shortDescription: "Industrial heat transfer products including chillers and temperature control",
    hasLogoOverlay: false,
  },
  {
    name: "Rapid Granulator",
    slug: "rapid-granulator",
    barLogo: "/images/brands/logos/official/rapid.png",
    image: "/images/brands/rapid.jpg",
    logo: "/images/brands/logos/rapid-logo.svg",
    shortDescription: "High-quality granulators for plastic recycling and size reduction",
    hasLogoOverlay: false,
  },
  {
    name: "Novatec",
    slug: "novatec",
    barLogo: "/images/brands/logos/official/novatec.png",
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Image%20%281%29.png-WMliaaHBU7C8wSx0t6Rqv9mxcWyhqU.jpeg",
    logo: "/images/brands/logos/novatec-logo.png",
    shortDescription: "Resin dryers, conveying and blending systems for plastics",
    hasLogoOverlay: true,
  },
  {
    name: "DynaCon",
    slug: "dynacon",
    barLogo: "/images/brands/logos/official/dynacon.png",
    image: "/images/brands/dynacon.jpg",
    logo: "/images/brands/logos/dynacon-logo.svg",
    shortDescription: "Flexible modular conveyor systems for manufacturing",
    hasLogoOverlay: false,
  },
  {
    name: "Sepro Group",
    slug: "sepro-group",
    barLogo: "/images/brands/logos/official/sepro.png",
    image: "/images/brands/sepro.jpg",
    logo: "/images/brands/logos/sepro-logo.svg",
    shortDescription: "3-axis, 5-axis and 6-axis robots for injection molding",
    hasLogoOverlay: false,
  },
  {
    name: "Bay Plastics Machinery",
    slug: "bay-plastics-machinery",
    barLogo: "/images/brands/logos/bay-plastics-logo.png",
    image: "/images/brands/bay-plastics.jpg",
    logo: "/images/brands/logos/bay-plastics-logo.png",
    shortDescription: "Strand pelletizers, conveyors, water baths and accessories",
    hasLogoOverlay: false,
  },
  {
    name: "H-P Products",
    slug: "hp-products",
    barLogo: "/images/brands/logos/hp-products-logo.png",
    image: "/images/brands/hp-products.jpg",
    logo: "/images/brands/logos/hp-products-logo.png",
    shortDescription: "Tubing, bends, and fittings for vacuum conveying",
    hasLogoOverlay: false,
  },
]
