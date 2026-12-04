import { contactSection, type QuoteFormDefinition } from "./types"

const VOLTAGES = ["575-600/3/60", "460-480/3/60", "208-230/3/60"]

/** Sepro — robot sizing. Required: contact + machine make/model and tonnage. Everything else optional. */
export const seproRobotSizing: QuoteFormDefinition = {
  id: "sepro-robot-sizing",
  title: "Robot Sizing",
  vendor: "Sepro Group",
  intro:
    "Tell us about your molding machine and application. Only your contact info and the machine make/model and tonnage are required — from those we can usually look up the rest.",
  sections: [
    contactSection,
    {
      title: "Application",
      fields: [
        {
          name: "application",
          label: "Please Select One",
          kind: "radio",
          full: true,
          options: ["Robot on New Machine", "Replacement of Old Robot", "Add Robot to Machine with No Robot"],
        },
      ],
    },
    {
      title: "IMM Data",
      fields: [
        { name: "machineMakeModel", label: "Machine Make/Model", kind: "text", required: true },
        { name: "machineTonnage", label: "Machine Size", unit: "tonnage", kind: "text", required: true },
        { name: "openingStroke", label: "Opening Stroke", kind: "text" },
        { name: "plantVoltage", label: "Plant Supply Voltage", kind: "select", options: VOLTAGES },
        { name: "machineVoltage", label: "Machine Voltage", kind: "select", options: VOLTAGES },
        {
          name: "machineInterface",
          label: "Machine Interface",
          kind: "select",
          options: ["EM12 / SPI 32", "EM67", "No Interface"],
        },
      ],
    },
    {
      title: "Info to Submit Robot RFQ",
      description: "Optional - only fill in what you know.",
      numbered: true,
      columns: 1,
      fields: [
        { name: "fixedPlatenThickness", label: "Fixed Platen Thickness", kind: "text" },
        { name: "platenCenterlineToFloor", label: "Platen Centerline to Floor", kind: "text" },
        { name: "topFixedPlatenToFloor", label: "Top Fixed Platen Distance to Floor", kind: "text" },
        { name: "frontGateToCenterline", label: "Front Gate to Middle Center Line Top Platen", kind: "text" },
        { name: "backGateToCenterline", label: "Back Gate to Middle Center Line Top Platen", kind: "text" },
        { name: "platenWidth", label: "Platen Width", kind: "text" },
        { name: "tieBarsWidth", label: "Tie-Bars Width", kind: "text" },
        { name: "tieBarsHeight", label: "Tie-Bars Height", kind: "text" },
        { name: "floorToObstruction", label: "Floor to IMM Door, Tie Bars, or Any Other Obstruction to Clear", kind: "text" },
        { name: "lowestObstruction", label: "Lowest Obstruction (Ceiling, Crane, etc.) Distance to Floor", kind: "text" },
        { name: "depositHeight", label: "Deposit Height (Table/Conveyor)", kind: "text" },
        { name: "dryCycleTime", label: "Machine Dry Cycle Time", kind: "text" },
        { name: "cycleTimeWithRobot", label: "Total Cycle Time with Robot", kind: "text" },
        {
          name: "releaseSide",
          label: "Robot Release Side",
          kind: "radio",
          options: ["Operator Side", "Non-Operator Side", "Clamp End Deposit"],
        },
        {
          name: "eoat",
          label: "E.O.A.T.",
          kind: "radio",
          options: ["Sepro to Supply", "Customer to Supply", "Third Party to Supply"],
        },
      ],
    },
    {
      title: "Part Info",
      columns: 1,
      fields: [
        { name: "material", label: "Material", kind: "text" },
        { name: "partWeight", label: "Total Part Weight", kind: "text" },
        { name: "runnerType", label: "Runner Type", kind: "radio", options: ["Cold Runner", "Hot Runner"] },
        { name: "runnerWeight", label: "Total Runner Weight", kind: "text" },
        { name: "notes", label: "Notes/Remarks", kind: "textarea", full: true },
        { name: "generalDrawings", label: "General Drawings", kind: "file", full: true },
        { name: "robotPlatenDrawings", label: "Robot & Platen Drawings", kind: "file", full: true },
        { name: "machineSpecs", label: "Machine Specs", kind: "file", full: true },
      ],
    },
  ],
}

/** Shibaura — machine sizing. Required: contact only. */
export const shibauraMachineSizing: QuoteFormDefinition = {
  id: "shibaura-machine-sizing",
  title: "Machine Sizing",
  vendor: "Shibaura Machine",
  intro:
    "Only your contact info is required. Something as simple as “quote a 500-ton machine” is enough to get the conversation started — add whatever else you know.",
  sections: [
    contactSection,
    {
      title: "Part/Mold Information",
      columns: 1,
      fields: [
        { name: "productName", label: "Name of Product", kind: "text" },
        { name: "industry", label: "Industry", kind: "text" },
        { name: "material", label: "Material", kind: "text" },
        { name: "cavities", label: "Cavities", kind: "text" },
        { name: "partWeight", label: "Part Weight", kind: "text" },
        { name: "runnerWeight", label: "Runner Weight", kind: "text" },
        { name: "moldSize", label: "Mold Size", unit: "horizontal × vertical × stack height", kind: "text" },
        { name: "moldGateType", label: "Mold Gate Type", kind: "radio", options: ["Hot Runner", "Cold Runner"] },
      ],
    },
    {
      title: "Machine / Process Requirements (Current Machine)",
      columns: 1,
      fields: [
        { name: "machineTonnage", label: "Machinery Type/Size", unit: "tonnage", kind: "text" },
        { name: "machineType", label: "Machine", kind: "radio", options: ["Hydraulic", "Servo Hydraulic", "All Electric"] },
        { name: "cycleTime", label: "Current Cycle Time", kind: "text" },
        { name: "barrelSize", label: "Barrel Size", unit: "PS oz", kind: "text" },
        { name: "injectionPressure", label: "Injection Pressure", kind: "text" },
        { name: "notes", label: "Please note any special requirements", kind: "textarea", full: true },
      ],
    },
  ],
}

/** Advantage Engineering — TCU sizing (°F). Required: contact only. */
export const advantageTcuSizing: QuoteFormDefinition = {
  id: "advantage-tcu-sizing",
  title: "Temperature Control Unit (TCU) Sizing",
  vendor: "Advantage Engineering",
  intro: "Only your contact info is required. Fill in whatever you know about the application.",
  sections: [
    contactSection,
    {
      title: "Temperature Controller Features",
      fields: [
        {
          name: "maxTemperature",
          label: "Maximum Temperature",
          kind: "select",
          options: ["250°F (Water)", "300°F (Water)", "500°F (Oil)"],
        },
        { name: "heatingPower", label: "Heating Power", kind: "select", options: ["3 kW", "6 kW", "9 kW", "12 kW", "18 kW", "36 kW"] },
        { name: "pumpHp", label: "Pump", kind: "select", options: ["3/4 HP", "1 HP", "2 HP", "5 HP", "7.5 HP"] },
        { name: "coolingPower", label: "Required Cooling Power", unit: "kW", kind: "text" },
      ],
    },
    {
      title: "Working Features",
      fields: [
        { name: "moldDimensions", label: "Mold Dimensions", unit: "W × H × L", kind: "text" },
        { name: "moldMaterial", label: "Mold Material", kind: "select", options: ["Aluminum", "Steel"] },
        { name: "materialType", label: "Material Type", placeholder: "ABS, PA, PC, …", kind: "text" },
        { name: "minTemp", label: "Working Minimum Temperature", unit: "°F", kind: "text" },
        { name: "maxTemp", label: "Working Maximum Temperature", unit: "°F", kind: "text" },
        { name: "voltagePrimary", label: "Supply Voltage — Primary Choice", kind: "select", options: ["Any", "460", "575", "230"] },
        { name: "voltageSecondary", label: "Supply Voltage — Secondary Choice", kind: "select", options: ["Any", "460", "575", "230"] },
      ],
    },
    {
      title: "Additional Info",
      fields: [{ name: "notes", label: "Notes/Remarks", kind: "textarea", full: true }],
    },
  ],
}

/** Default quote form for vendors without a sizing form (contact + message, optional attachment). */
function generalQuote(
  id: string,
  vendor: string,
  opts: { title?: string; intro?: string; products?: string[]; attachmentLabel?: string } = {},
): QuoteFormDefinition {
  return {
    id,
    title: opts.title ?? "Quote Request",
    vendor,
    intro: opts.intro,
    sections: [
      contactSection,
      {
        title: "Your Request",
        description: "How can we help?",
        fields: [
          ...(opts.products
            ? [{ name: "product", label: "Product", kind: "select" as const, options: opts.products, full: true }]
            : []),
          {
            name: "message",
            label: "",
            kind: "textarea" as const,
            full: true,
            placeholder: "Tell us about your application, or request a site visit / engineering review.",
          },
          ...(opts.attachmentLabel ? [{ name: "attachment", label: opts.attachmentLabel, kind: "file" as const, full: true }] : []),
        ],
      },
    ],
  }
}

export const ADVANTAGE_PRODUCTS = [
  "Water Chillers",
  "Temperature Control Units",
  "Evaporative Cooling Towers",
  "Central Chilling Systems",
]

export const advantageGeneralQuote = generalQuote("advantage-quote", "Advantage Engineering", {
  products: ADVANTAGE_PRODUCTS.filter((p) => p !== "Temperature Control Units"),
  intro: "Chillers, towers and central systems are sized with you — tell us about the application and we’ll follow up, or request a site visit.",
})

export const novatecQuote = generalQuote("novatec-quote", "Novatec", {
  title: "Quote / Site Visit Request",
  intro: "Novatec’s drying, conveying and blending line is broad — tell us what you’re working on and we’ll follow up or schedule a visit.",
})

export const xaloyQuote = generalQuote("xaloy-quote", "Xaloy", {
  intro: "Attach a completed Injection or Extrusion Design Data Sheet if you have one — the more we know up front, the better.",
  attachmentLabel: "Completed Design Data Sheet (optional)",
})

const allForms = [seproRobotSizing, shibauraMachineSizing, advantageTcuSizing, advantageGeneralQuote, novatecQuote, xaloyQuote]

// House rule: every form opens with the customer's contact info. Fail fast if one doesn't.
for (const d of allForms) {
  if (d.sections[0] !== contactSection) throw new Error(`Quote form "${d.id}" must start with contactSection`)
}

export const quoteForms: Record<string, QuoteFormDefinition> = Object.fromEntries(allForms.map((d) => [d.id, d]))
