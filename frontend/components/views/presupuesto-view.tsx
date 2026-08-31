"use client"

import * as React from "react"
import { toast } from "sonner"
import { PackageIcon, UserIcon, ReceiptIcon, SaveIcon, CheckCircle2Icon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useData } from "@/components/dashboard/data-context"
import { calculatePrice, formatCurrency, type Variant } from "@/lib/mock-data"

export function PresupuestoView({ onCreated }: { onCreated?: () => void }) {
  const { categories, filaments, settings, addOrder } = useData()

  const [categoryId, setCategoryId] = React.useState<string>("")
  const [modelId, setModelId] = React.useState<string>("")
  const [variantId, setVariantId] = React.useState<string>("")
  const [filamentId, setFilamentId] = React.useState<string>("")
  const [quantity, setQuantity] = React.useState<number>(1)
  const [discount, setDiscount] = React.useState<number>(0)
  const [description, setDescription] = React.useState<string>("")

  const [name, setName] = React.useState<string>("")
  const [surname, setSurname] = React.useState<string>("")
  const [phone, setPhone] = React.useState<string>("")
  const [address, setAddress] = React.useState<string>("")

  const category = categories.find((c) => c.id === categoryId)
  const model = category?.models.find((m) => m.id === modelId)
  const variant: Variant | null = model?.variants.find((v) => v.id === variantId) ?? null
  const filament = filaments.find((f) => f.id === filamentId)

  const baseCost =
    filament?.type === "PLA Silk" ? settings.baseCostPLASilk : settings.baseCostPLA

  const price = calculatePrice({
    variant,
    filamentCostPerKg: filament?.costPerKg ?? 0,
    baseCost,
    settings,
    quantity,
  })

  function handleCategory(value: string) {
    setCategoryId(value)
    setModelId("")
    setVariantId("")
  }
  function handleModel(value: string) {
    setModelId(value)
    setVariantId("")
  }

  const canSubmit = Boolean(variant && name.trim())

  function buildProductLabel() {
    if (!model || !variant) return "Custom order"
    return `${model.name} · ${variant.name}`
  }

  function handleCreate() {
    if (!canSubmit || !variant) {
      toast.error("Complete el producto y el nombre del cliente.")
      return
    }
    
    const discountValue = price.total * (discount / 100)
    const finalTotal = Math.max(0, price.total - discountValue)

    // Le mandamos todos los datos separados para que addOrder haga su magia
    addOrder({
      clientName: name,
      clientSurname: surname,
      clientPhone: phone,
      clientAddress: address,
      variantId,
      filamentId,
      quantity,
      description,
      discount: discountValue,
      total: finalTotal,
    })
    toast.success("Pedido creado correctamente", { 
      description: `${buildProductLabel()} · ${formatCurrency(finalTotal)}` 
    })
    onCreated?.()
  }

  function handleDraft() {
    toast("Draft saved", { description: "You can finish this quote later." })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <PackageIcon className="size-4" />
              </span>
              <div>
                <CardTitle>Resumen del Presupuesto</CardTitle>
                <CardDescription>Desglose de costos y precio final de venta.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel>Categoría</FieldLabel>
                  <Select value={categoryId} onValueChange={(v) => handleCategory(v as string)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Elegir del catálogo...">
                        {() => category?.name ?? "Select category"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Modelo</FieldLabel>
                  <Select value={modelId} onValueChange={(v) => handleModel(v as string)} disabled={!category}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select model">
                        {() => model?.name ?? "Select model"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {category?.models.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Variante</FieldLabel>
                  <Select value={variantId} onValueChange={(v) => setVariantId(v as string)} disabled={!model}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select variant">
                        {() => variant?.name ?? "Select variant"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {model?.variants.map((v) => (
                          <SelectItem key={v.id} value={v.id}>
                            {v.name} — {v.dimensions}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field className="sm:col-span-2">
                  <FieldLabel>Tipo de Filamento y Color</FieldLabel>
                  <Select value={filamentId} onValueChange={(v) => setFilamentId(v as string)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select filament">
                        {() =>
                          filament
                            ? `${filament.type} — ${filament.color}`
                            : "Select filament"
                        }
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {filaments.map((f) => (
                          <SelectItem key={f.id} value={f.id}>
                            {f.type} — {f.color} ({f.grams} g avail.)
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="quantity">Cantidad</FieldLabel>
                  <div className="flex items-center gap-4">
                    <Input
                      id="quantity"
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                      className="w-24"
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="discount">Descuento (%)</FieldLabel>
                  <Input
                    id="discount"
                    type="number"
                    min={0}
                    max={100}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="description">Personalization Details / Description</FieldLabel>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Colors, text to engrave, references, deadlines…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <UserIcon className="size-4" />
              </span>
              <div>
                <CardTitle>Client Details</CardTitle>
                <CardDescription>Who is this order for?</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="María" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="surname">Surname</FieldLabel>
                  <Input id="surname" value={surname} onChange={(e) => setSurname(e.target.value)} placeholder="González" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+54 11 5555 5555" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="address">Address</FieldLabel>
                  <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Av. Rivadavia 1200" />
                </Field>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card className="lg:sticky lg:top-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ReceiptIcon className="size-4 text-muted-foreground" />
              <CardTitle>Order Summary</CardTitle>
            </div>
            <CardDescription>Live price estimate.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <SummaryRow label="Product">
              <span className="text-right">{variant ? buildProductLabel() : "—"}</span>
            </SummaryRow>
            <SummaryRow label="Filament">
              <span className="text-right">{filament ? `${filament.type} · ${filament.color}` : "—"}</span>
            </SummaryRow>
            <Separator />
            <div className="flex flex-col gap-2 text-sm">
              <CostLine label="Material" value={price.material} />
              <CostLine label="Printing time" value={price.printing} />
              <CostLine label="Design time" value={price.design} />
              <div className="flex justify-between text-muted-foreground">
                <span>Margin multiplier</span>
                <span className="tabular-nums">×{settings.profitMargin.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Quantity</span>
                <span className="tabular-nums">×{quantity}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between font-medium text-emerald-500">
                  <span>Descuento ({discount}%)</span>
                  <span className="tabular-nums">-{formatCurrency(price.total * (discount / 100))}</span>
                </div>
              )}
            </div>
            <Separator />
            <div className="flex items-end justify-between">
              <span className="text-foreground">Precio Final</span>
              <span className="text-3xl font-semibold tracking-tight tabular-nums">
                {formatCurrency(Math.max(0, price.total - (price.total * (discount / 100))))}
              </span>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <Button onClick={handleCreate} disabled={!canSubmit}>
                <CheckCircle2Icon data-icon="inline-start" />
                Crear Pedido
              </Button>
              <Button variant="outline" onClick={handleDraft}>
                <SaveIcon data-icon="inline-start" />
                Save as Draft
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-muted-foreground">Costo de Materiales</span>
      <span className="max-w-[60%] font-medium">{children}</span>
    </div>
  )
}

function CostLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{formatCurrency(value)}</span>
    </div>
  )
}
