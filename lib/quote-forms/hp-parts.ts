/**
 * H-P Products vacuum conveying catalog, transcribed from the "PM-LLC HP form prototype" sheet
 * (tabs 2.0 / 2.5 / 3.0 / 4.0). Customers pick by description; the emailed request lists part numbers.
 * Part numbers are kept exactly as given in the sheet.
 */

export type HpMaterial = "Aluminum" | "Stainless"
export type HpSize = "2.0" | "2.5" | "3.0" | "4.0"

export type HpCategoryId =
  | "tube"
  | "bendElbow"
  | "lateral"
  | "coupling"
  | "vacuumPlug"
  | "maleCamLock"
  | "femaleCamLock"
  | "dustCap"
  | "flexHose"
  | "wand"
  | "hoseClamp"
  | "tubeClamp"

export type HpPart = {
  part: string
  description: string
  category: HpCategoryId
  /** Option group within a category's dropdown (e.g. Material vs. Vacuum elbows) */
  subgroup?: string
  /** Undefined = applies to either material */
  material?: HpMaterial
}

export type HpCategory = { id: HpCategoryId; label: string; group: "Tubing & Bends" | "Methods of Joining" | "Auxiliary Pieces" }

export const HP_CATEGORIES: HpCategory[] = [
  { id: "bendElbow", label: "Tubing Bends & Elbows", group: "Tubing & Bends" },
  { id: "lateral", label: "Laterals (45°) & Tees", group: "Tubing & Bends" },
  { id: "coupling", label: "Couplings", group: "Methods of Joining" },
  { id: "vacuumPlug", label: "Vacuum Plugs", group: "Methods of Joining" },
  { id: "maleCamLock", label: "Male Cam Lock on Tube Stub", group: "Methods of Joining" },
  { id: "femaleCamLock", label: "Female Cam Lock on Tube Stub", group: "Methods of Joining" },
  { id: "dustCap", label: "Dust Cap Female", group: "Methods of Joining" },
  { id: "flexHose", label: "Flex Hose with Static Wire (50 ft rolls)", group: "Auxiliary Pieces" },
  { id: "wand", label: "Aluminum Vacuum Wands", group: "Auxiliary Pieces" },
  { id: "hoseClamp", label: "Flex Hose Clamps", group: "Auxiliary Pieces" },
  { id: "tubeClamp", label: "Tube Clamps for Unistrut (packs of 4)", group: "Auxiliary Pieces" },
]

export const HP_SIZES: HpSize[] = ["2.0", "2.5", "3.0", "4.0"]
export const HP_MATERIALS: HpMaterial[] = ["Aluminum", "Stainless"]
export const TUBE_STICK_FEET = 20

const A: HpMaterial = "Aluminum"
const S: HpMaterial = "Stainless"

export const HP_PARTS: Record<HpSize, HpPart[]> = {
  "2.0": [
    { part: "16ST200A", description: 'Tube 2.0" OD x 16 ga Aluminum, 20 ft length', category: "tube", material: A },
    { part: "16WT200S", description: 'Tube 2.0" OD x 16 ga Stainless Steel, 20 ft length', category: "tube", material: S },
    { part: "CP20062B-16Z", description: '2.0" Instalok coupling, 6" long, 16 ga', category: "coupling" },
    { part: "20003B11", description: '2.0" 3-bolt coupling with black gasket & protector', category: "coupling" },
    { part: "16-200242-A", description: 'Elbow LR 90° 2.0" on 24" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-200242-S", description: 'Elbow LR 90° 2.0" on 24" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-200182-A", description: 'Elbow LR 90° 2.0" on 18" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-200182-S", description: 'Elbow LR 90° 2.0" on 18" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-200121-A", description: 'Elbow LR 45° 2.0" on 12" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-200121-S", description: 'Elbow LR 45° 2.0" on 12" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16TEE200A", description: 'Vacuum tee 2.0" x 2.0" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16MIT200A", description: 'Vacuum elbow 90° 2.0" mitered, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "16-200062-A", description: 'Elbow 90° 2.0" on 6" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "16LAT2001A", description: 'Lateral 45° 2.0" x 2.0" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16LAT2501S", description: 'Lateral 45° 2.0" x 2.0", 16 ga Stainless', category: "lateral", material: S },
    { part: "DC-200-B", description: 'Instalok dust cap 2.0" black O-ring (end of vacuum line plug)', category: "vacuumPlug" },
    { part: "AWS200AL-16A", description: 'Male quick-change adaptor with stub 2.0", 16 ga Aluminum', category: "maleCamLock", material: A },
    { part: "V200FAL", description: 'Dust cap 2.0" (female) Aluminum, for male adaptor', category: "dustCap" },
    { part: "BRCHAIN12R", description: 'Brass chain with rings, 12" (holds dust cap)', category: "dustCap" },
    { part: "DWS200AL-16A", description: 'Female quick coupler (cam lock) with stub 2.0" Aluminum', category: "femaleCamLock", material: A },
    { part: "TCL-200", description: 'Unistrut tube clamp 2.0" OD, 4 per pack with bolt', category: "tubeClamp" },
    { part: "11VW200A", description: 'Vacuum wand 2.0" 11 ga Aluminum with air flow adjustment', category: "wand" },
    { part: "WE200-50", description: 'Flex hose PVC 2-1/2" heavy duty with static wire, clear, 50 ft roll', category: "flexHose" },
    { part: "WGSS200", description: 'Stainless steel worm gear hose clamp 1/2" wide 2.0" (10 per pack)', category: "hoseClamp" },
  ],
  "2.5": [
    { part: "16ST250A", description: 'Tube 2.5" OD x 16 ga Aluminum, 20 ft length', category: "tube", material: A },
    { part: "16WT250S", description: 'Tube 2.5" OD x 16 ga Stainless Steel, 20 ft length', category: "tube", material: S },
    { part: "CP25062B-16Z", description: '2.5" Instalok coupling, 6" long, 16 ga', category: "coupling" },
    { part: "25003B11", description: '2.5" 3-bolt coupling with black gasket & protector', category: "coupling" },
    { part: "2302763B20250GL", description: 'Coupling for 2.5" glass elbow to 2.5" OD tubing', category: "coupling" },
    { part: "16-250242-A", description: 'Elbow LR 90° 2-1/2" on 24" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-250242-S", description: 'Elbow LR 90° 2-1/2" on 24" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-250182-A", description: 'Elbow LR 90° 2-1/2" on 18" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-250182-S", description: 'Elbow LR 90° 2-1/2" on 18" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-250121-A", description: 'Elbow LR 45° 2-1/2" on 12" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-250121-S", description: 'Elbow LR 45° 2-1/2" on 12" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "GL2766418", description: '2.5" 90° 18" centerline radius glass elbow with copper strip', category: "bendElbow", subgroup: "Material Elbows" },
    { part: "GL2766218", description: '2.5" 45° 18" centerline radius glass elbow with copper strip', category: "bendElbow", subgroup: "Material Elbows" },
    { part: "RAS25090", description: '2.5" OD 16 ga Rabend, stainless steel', category: "bendElbow", subgroup: "Tubing Bends (Rabend)", material: S },
    { part: "RAN25090", description: '2.5" OD 16 ga Rabend, stainless steel / Nitec (nitrided treatment)', category: "bendElbow", subgroup: "Tubing Bends (Rabend)", material: S },
    { part: "16TEE250A", description: 'Vacuum tee 2-1/2" x 2-1/2" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16MIT250A", description: 'Vacuum elbow 90° 2-1/2" mitered, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "16-250062-A", description: 'Elbow 90° 2-1/2" on 6" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "16LAT2501A", description: 'Lateral 45° 2-1/2" x 2-1/2" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16LAT2501S", description: 'Lateral 45° 2-1/2" x 2-1/2", 16 ga Stainless', category: "lateral", material: S },
    { part: "DC-250-B", description: 'Instalok dust cap 2.5" black O-ring (end of vacuum line plug)', category: "vacuumPlug" },
    { part: "AWS250AL-16A", description: 'Male quick-change adaptor with stub 2-1/2", 16 ga Aluminum', category: "maleCamLock", material: A },
    { part: "V250FAL", description: 'Dust cap 2-1/2" (female) Aluminum, for male adaptor', category: "dustCap" },
    { part: "BRCHAIN12R", description: 'Brass chain with rings, 12" (holds dust cap)', category: "dustCap" },
    { part: "DWS250AL-16A", description: 'Female quick coupler (cam lock) with stub 2-1/2" Aluminum', category: "femaleCamLock", material: A },
    { part: "TCL-300", description: 'Unistrut tube clamp 3.0" OD, 4 per pack with bolt', category: "tubeClamp" },
    { part: "11VW250A", description: 'Vacuum wand 2.5" 11 ga Aluminum with air flow adjustment', category: "wand" },
    { part: "WE250-50", description: 'Flex hose PVC 2-1/2" heavy duty with static wire, clear, 50 ft roll', category: "flexHose" },
    { part: "WGSS250", description: 'Stainless steel worm gear hose clamp 1/2" wide, 2.1"–3" ID (10 per pack)', category: "hoseClamp" },
  ],
  "3.0": [
    { part: "16ST300A", description: 'Tube 3.0" OD x 16 ga Aluminum, 20 ft length', category: "tube", material: A },
    { part: "16WT300S", description: 'Tube 3.0" OD x 16 ga Stainless Steel, 20 ft length', category: "tube", material: S },
    { part: "CP30062B-16Z", description: '3.0" Instalok coupling, 6" long, 16 ga', category: "coupling" },
    { part: "30003B11", description: '3.0" 3-bolt coupling with black gasket & protector', category: "coupling" },
    { part: "2303263B20300GL", description: 'Coupling for 3.0" glass elbow to 3.0" OD tubing', category: "coupling" },
    { part: "16-300362-A", description: 'Elbow LR 90° 3.0" on 36" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-300362-S", description: 'Elbow LR 90° 3.0" on 36" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-300242-A", description: 'Elbow LR 90° 3.0" on 24" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-3000242-S", description: 'Elbow LR 90° 3.0" on 24" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-300181-A", description: 'Elbow LR 45° 3.0" on 18" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-300181-S", description: 'Elbow LR 45° 3.0" on 18" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-300121-A", description: 'Elbow LR 45° 3.0" on 12" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-300121-S", description: 'Elbow LR 45° 3.0" on 12" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "GL3266418", description: '3.0" 90° 18" centerline radius glass elbow with copper strip', category: "bendElbow", subgroup: "Material Elbows" },
    { part: "GL3266218", description: '3.0" 45° 18" centerline radius glass elbow with copper strip', category: "bendElbow", subgroup: "Material Elbows" },
    { part: "RAS30090", description: '3.0" OD 16 ga Rabend, stainless steel', category: "bendElbow", subgroup: "Tubing Bends (Rabend)", material: S },
    { part: "RAN30090", description: '3.0" OD 16 ga Rabend, stainless steel / Nitec (nitrided treatment)', category: "bendElbow", subgroup: "Tubing Bends (Rabend)", material: S },
    { part: "16TEE300A", description: 'Vacuum tee 3.0" x 3.0" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16MIT300A", description: 'Vacuum elbow 90° 3.0" mitered, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "16-300092-A", description: 'Elbow LR 90° 3.0" on 9" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "16LAT3001A", description: 'Lateral 45° 3.0" x 3.0" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16LAT3001S", description: 'Lateral 45° 3.0" x 3.0", 16 ga Stainless', category: "lateral", material: S },
    { part: "DC-300-B", description: 'Instalok dust cap 3.0" black O-ring (end of vacuum line plug)', category: "vacuumPlug" },
    { part: "AWS300AL-16A", description: 'Male quick-change adaptor with stub 3.0", 16 ga Aluminum', category: "maleCamLock", material: A },
    { part: "V300FAL", description: 'Dust cap 3.0" (female) Aluminum, for male adaptor', category: "dustCap" },
    { part: "BRCHAIN12R", description: 'Brass chain with rings, 12" (holds dust cap)', category: "dustCap" },
    { part: "DWS300AL-16A", description: 'Female quick coupler (cam lock) with stub 3.0" Aluminum', category: "femaleCamLock", material: A },
    { part: "TCL-300", description: 'Unistrut tube clamp 3.0" OD, 4 per pack with bolt', category: "tubeClamp" },
    { part: "11VW300A", description: 'Vacuum wand 3.0" 11 ga Aluminum with air flow adjustment', category: "wand" },
    { part: "WE300-50", description: 'Flex hose PVC 3.0" heavy duty with static wire, clear, 50 ft roll', category: "flexHose" },
    { part: "WGSS300", description: 'Stainless steel worm gear flex hose clamp 2.563"–3.5" (10 per box)', category: "hoseClamp" },
  ],
  "4.0": [
    { part: "16ST400A", description: 'Tube 4.0" OD x 16 ga Aluminum, 20 ft length', category: "tube", material: A },
    { part: "16WT400S", description: 'Tube 4.0" OD x 16 ga Stainless Steel, 20 ft length', category: "tube", material: S },
    { part: "40004B11", description: '4.0" 4-bolt coupling with black gasket & protector', category: "coupling" },
    { part: "16-400362-A", description: 'Elbow LR 90° 4.0" on 36" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-400362-S", description: 'Elbow LR 90° 4.0" on 36" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "16-400242-A", description: 'Elbow LR 90° 4.0" on 24" centerline radius, 16 ga Aluminum', category: "bendElbow", subgroup: "Material Elbows", material: A },
    { part: "16-4000242-S", description: 'Elbow LR 90° 4.0" on 24" centerline radius, 16 ga Stainless', category: "bendElbow", subgroup: "Material Elbows", material: S },
    { part: "RAS40090", description: '4.0" OD 16 ga Rabend, stainless steel', category: "bendElbow", subgroup: "Tubing Bends (Rabend)", material: S },
    { part: "RAN40090", description: '4.0" OD 16 ga Rabend, stainless steel / Nitec (nitrided treatment)', category: "bendElbow", subgroup: "Tubing Bends (Rabend)", material: S },
    { part: "16TEE400A", description: 'Vacuum tee 4.0" x 4.0" straight, 16 ga Aluminum', category: "lateral", material: A },
    { part: "16MIT400A", description: 'Vacuum elbow 90° 4.0" mitered, 16 ga Aluminum', category: "bendElbow", subgroup: "Vacuum Elbows", material: A },
    { part: "DC-400-B", description: 'Instalok dust cap 4.0" black O-ring (end of vacuum line plug)', category: "vacuumPlug" },
    { part: "AWS400AL-16A", description: 'Male quick-change adaptor with stub 4.0", 16 ga Aluminum', category: "maleCamLock", material: A },
    { part: "V400FAL", description: 'Dust cap 4.0" (female) Aluminum, for male adaptor', category: "dustCap" },
    { part: "BRCHAIN12R", description: 'Brass chain with rings, 12" (holds dust cap)', category: "dustCap" },
    { part: "DWS400AL-16A", description: 'Female quick coupler (cam lock) with stub 4.0" Aluminum', category: "femaleCamLock", material: A },
    { part: "TCL-400", description: 'Unistrut tube clamp 4.0" OD, 4 per pack with bolt', category: "tubeClamp" },
    { part: "11VW400A", description: 'Vacuum wand 4.0" 11 ga Aluminum with air flow adjustment', category: "wand" },
    { part: "WE400-50", description: 'Flex hose PVC 4.0" heavy duty with static wire, clear, 50 ft roll', category: "flexHose" },
    { part: "WGSS300", description: 'Stainless steel worm gear flex hose clamp 2.563"–3.5" (10 per box)', category: "hoseClamp" },
  ],
}

/** Parts offered for a category at a size, narrowed to the chosen tubing material (untagged parts always show). */
const SUBGROUP_ORDER = ["Material Elbows", "Tubing Bends (Rabend)", "Vacuum Elbows"]

export function partsFor(size: HpSize, category: HpCategoryId, material?: HpMaterial): HpPart[] {
  return HP_PARTS[size]
    .filter((p) => p.category === category && (!material || !p.material || p.material === material))
    .sort((a, b) => SUBGROUP_ORDER.indexOf(a.subgroup ?? "") - SUBGROUP_ORDER.indexOf(b.subgroup ?? ""))
}

export function findPart(size: HpSize, part: string): HpPart | undefined {
  return HP_PARTS[size].find((p) => p.part === part)
}

export function tubePart(size: HpSize, material: HpMaterial): HpPart | undefined {
  return HP_PARTS[size].find((p) => p.category === "tube" && p.material === material)
}

/** Round a requested run length up to whole 20 ft sticks. */
export function sticksForLength(feet: number): number {
  if (!Number.isFinite(feet) || feet <= 0) return 0
  return Math.ceil(feet / TUBE_STICK_FEET)
}

/** Payload shape posted by the HP form */
export type HpLineItem = { part: string; qty: number }
export type HpSystemBlock = {
  size: HpSize
  material: HpMaterial
  totalLengthFt: number
  items: HpLineItem[]
}
