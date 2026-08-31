export type OrderStatus = "FALTA_CONFIRMACION" | "MANDAR_DISEÑO" | "MANDAR_IMPRIMIR" | "COORDINAR_ENTREGA" | "ENTREGA_COORDINADA" | "ENTREGADO"

export type Order = {
  id: string
  client: string
  date: string
  status: OrderStatus
  total: number
  address: string
  items: {
    productName: string
    quantity: number
    unitPrice: number
    observations: string
  }[]
  deliveryInfo?: {
    type: string
    status: string
    date: string
    time: string
    address: string
  }
}

export type Variant = {
  id: string
  name: string
  dimensions: string
  printHours: number
  designHours: number
  grams: number
}

export type Model = {
  id: string
  name: string
  designHours?: number
  variants: Variant[]
}

export type Category = {
  id: string
  name: string
  models: Model[]
}

export type FilamentType = "PLA" | "PLA Silk"

export type Filament = {
  id: string
  type: FilamentType
  color: string
  grams: number
  costPerKg: number
}

export type Settings = {
  printCostPerHour: number
  designCostPerHour: number
  profitMargin: number
  baseCostPLA: number
  baseCostPLASilk: number
}

export type Delivery = {
  id: string
  date: string
  client: string
  address: string
}

export const initialSettings: Settings = {
  printCostPerHour: 2.5,
  designCostPerHour: 12,
  profitMargin: 3.0,
  baseCostPLA: 18,
  baseCostPLASilk: 24,
}

export const initialCategories: Category[] = [
  {
    id: "cat-1",
    name: "Cake Toppers",
    models: [
      {
        id: "mod-1",
        name: "Action Figure",
        variants: [
          { id: "var-1", name: "Small", dimensions: "60 × 40 × 30 mm", printHours: 2.5, designHours: 1, grams: 28 },
          { id: "var-2", name: "Medium", dimensions: "90 × 60 × 45 mm", printHours: 4, designHours: 1.5, grams: 52 },
          { id: "var-3", name: "Large", dimensions: "130 × 85 × 60 mm", printHours: 6.5, designHours: 2, grams: 96 },
        ],
      },
      {
        id: "mod-2",
        name: "Custom Name Sign",
        variants: [
          { id: "var-4", name: "Single Line", dimensions: "150 × 40 × 8 mm", printHours: 1.5, designHours: 0.5, grams: 22 },
          { id: "var-5", name: "Double Line", dimensions: "150 × 80 × 8 mm", printHours: 2.8, designHours: 0.75, grams: 40 },
        ],
      },
    ],
  },
  {
    id: "cat-2",
    name: "Home Decor",
    models: [
      {
        id: "mod-3",
        name: "Geometric Vase",
        variants: [
          { id: "var-6", name: "Tall", dimensions: "80 × 80 × 200 mm", printHours: 7, designHours: 1, grams: 140 },
          { id: "var-7", name: "Wide", dimensions: "120 × 120 × 120 mm", printHours: 5.5, designHours: 1, grams: 118 },
        ],
      },
      {
        id: "mod-4",
        name: "Wall Planter",
        variants: [
          { id: "var-8", name: "Standard", dimensions: "110 × 70 × 90 mm", printHours: 4.2, designHours: 0.5, grams: 74 },
        ],
      },
    ],
  },
  {
    id: "cat-3",
    name: "Cosplay Props",
    models: [
      {
        id: "mod-5",
        name: "Emblem Badge",
        variants: [
          { id: "var-9", name: "Chest Plate", dimensions: "180 × 120 × 15 mm", printHours: 9, designHours: 3, grams: 210 },
        ],
      },
    ],
  },
]

export const initialFilaments: Filament[] = [
  { id: "fil-1", type: "PLA", color: "Black", grams: 2400, costPerKg: 18 },
  { id: "fil-2", type: "PLA", color: "White", grams: 1800, costPerKg: 18 },
  { id: "fil-3", type: "PLA", color: "Red", grams: 640, costPerKg: 19 },
  { id: "fil-4", type: "PLA Silk", color: "Gold", grams: 320, costPerKg: 26 },
  { id: "fil-5", type: "PLA Silk", color: "Silver", grams: 1150, costPerKg: 26 },
  { id: "fil-6", type: "PLA", color: "Blue", grams: 90, costPerKg: 19 },
]

export const initialOrders: Order[] = [
  { id: "ORD-1042", client: "María González", date: "2026-08-10", status: "MANDAR_DISEÑO", total: 48.5, address: "Av. Rivadavia 1200, CABA", items: [{ productName: "Action Figure · Medium", quantity: 1, unitPrice: 48.5, observations: "" }] },
  { id: "ORD-1041", client: "Lucas Fernández", date: "2026-08-09", status: "MANDAR_IMPRIMIR", total: 132.0, address: "Calle Falsa 123, Córdoba", items: [{ productName: "Geometric Vase · Tall", quantity: 2, unitPrice: 66.0, observations: "" }] },
  { id: "ORD-1040", client: "Sofía Martínez", date: "2026-08-08", status: "COORDINAR_ENTREGA", total: 27.75, address: "San Martín 450, Rosario", items: [{ productName: "Custom Name Sign · Single Line", quantity: 1, unitPrice: 27.75, observations: "" }] },
  { id: "ORD-1039", client: "Diego Ramírez", date: "2026-08-07", status: "ENTREGA_COORDINADA", total: 89.9, address: "Belgrano 890, Mendoza", items: [{ productName: "Emblem Badge · Chest Plate", quantity: 1, unitPrice: 89.9, observations: "" }] },
  { id: "ORD-1038", client: "Valentina Ruiz", date: "2026-08-06", status: "ENTREGADO", total: 64.2, address: "Mitre 300, La Plata", items: [{ productName: "Wall Planter · Standard", quantity: 2, unitPrice: 32.1, observations: "" }] },
  { id: "ORD-1037", client: "Tomás Herrera", date: "2026-08-05", status: "MANDAR_DISEÑO", total: 41.0, address: "Sarmiento 780, Salta", items: [{ productName: "Action Figure · Small", quantity: 1, unitPrice: 41.0, observations: "" }] },
]

export const initialDeliveries: Delivery[] = [
  { id: "del-1", date: "2026-08-13", client: "Sofía Martínez", address: "San Martín 450, Rosario" },
  { id: "del-2", date: "2026-08-14", client: "Valentina Ruiz", address: "Mitre 300, La Plata" },
  { id: "del-3", date: "2026-08-16", client: "Lucas Fernández", address: "Calle Falsa 123, Córdoba" },
  { id: "del-4", date: "2026-08-18", client: "Diego Ramírez", address: "Belgrano 890, Mendoza" },
]

export const statusLabels: Record<OrderStatus, string> = {
  "FALTA_CONFIRMACION": "Falta Confirmación",
  "MANDAR_DISEÑO": "Mandar Diseño",
  "MANDAR_IMPRIMIR": "Mandar a Imprimir",
  "COORDINAR_ENTREGA": "Coordinar Entrega",
  "ENTREGA_COORDINADA": "Entrega Coordinada",
  "ENTREGADO": "Entregado",
}

export function calculatePrice({
  variant,
  filamentCostPerKg,
  baseCost,
  settings,
  quantity,
}: {
  variant: Variant | null
  filamentCostPerKg: number
  baseCost: number
  settings: Settings
  quantity: number
}): { material: number; printing: number; design: number; unit: number; total: number } {
  if (!variant) return { material: 0, printing: 0, design: 0, unit: 0, total: 0 }
  const material = (variant.grams / 1000) * baseCost
  const printing = variant.printHours * settings.printCostPerHour
  const design = variant.designHours * settings.designCostPerHour
  let unit = (material + printing + design) * settings.profitMargin
  unit = Math.round(unit / 100) * 100
  return {
    material,
    printing,
    design,
    unit,
    total: unit * Math.max(1, quantity),
  }
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value)
}
