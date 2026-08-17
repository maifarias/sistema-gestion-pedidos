"use client"

import * as React from "react"
import { toast } from "sonner"
import { PlusIcon, AlertTriangleIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useData } from "@/components/dashboard/data-context"
import { formatCurrency, type FilamentType } from "@/lib/mock-data"

const LOW_STOCK = 500

export function InventoryView() {
  const { filaments, restockFilament } = useData()
  const [open, setOpen] = React.useState(false)

  const [type, setType] = React.useState<FilamentType>("PLA")
  const [color, setColor] = React.useState("")
  const [kilograms, setKilograms] = React.useState("")
  const [costPerKg, setCostPerKg] = React.useState("")

  const totalGrams = filaments.reduce((n, f) => n + f.grams, 0)
  const lowStock = filaments.filter((f) => f.grams < LOW_STOCK).length

  function handleRestock() {
    const kg = Number(kilograms)
    if (!color.trim() || !kg || kg <= 0) {
      toast.error("Select a color and enter kilograms.")
      return
    }
    restockFilament(type, color.trim(), kg, Number(costPerKg) || 0)
    toast.success("Inventory restocked", {
      description: `+${kg * 1000} g of ${type} · ${color.trim()}`,
    })
    setOpen(false)
    setColor("")
    setKilograms("")
    setCostPerKg("")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Filament spools" value={String(filaments.length)} />
        <StatCard label="Total available" value={`${(totalGrams / 1000).toFixed(2)} kg`} />
        <StatCard
          label="Low stock"
          value={String(lowStock)}
          warn={lowStock > 0}
        />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex flex-col gap-1.5">
            <CardTitle>Inventario de Filamentos</CardTitle>
            <CardDescription>Carretes disponibles actualmente en el estudio.</CardDescription>
          </div>
          <Button onClick={() => setOpen(true)}>
            <PlusIcon data-icon="inline-start" />
            Reabastecer
          </Button>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Tipo</TableHead>
                <TableHead>Color</TableHead>
                <TableHead className="text-right">Disponible</TableHead>
                <TableHead className="text-right">Costo / Kg</TableHead>
                <TableHead className="pr-6 text-right">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filaments.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="pl-6">
                    <Badge variant={f.type === "PLA Silk" ? "default" : "secondary"}>
                      {f.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{f.color}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {f.grams.toLocaleString()} g
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {formatCurrency(f.costPerKg)}
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    {f.grams < LOW_STOCK ? (
                      <Badge
                        variant="secondary"
                        className="border-transparent bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                      >
                        <AlertTriangleIcon data-icon="inline-start" />
                        Bajo
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                      >
                        En stock
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reabastecer Filamento</DialogTitle>
            <DialogDescription>
              Cada kilogramo añade 1,000 g al inventario disponible.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Tipo</FieldLabel>
                <Select value={type} onValueChange={(v) => setType(v as FilamentType)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="PLA">PLA</SelectItem>
                      <SelectItem value="PLA Silk">PLA Silk</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="restock-color">Color</FieldLabel>
                <Input
                  id="restock-color"
                  placeholder="ej. Negro"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="restock-kg">Kilogramos adquiridos</FieldLabel>
                <Input
                  id="restock-kg"
                  type="number"
                  min={0}
                  step="0.5"
                  placeholder="1"
                  value={kilograms}
                  onChange={(e) => setKilograms(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="restock-cost">Costo / Kg (opcional)</FieldLabel>
                <Input
                  id="restock-cost"
                  type="number"
                  min={0}
                  placeholder="18"
                  value={costPerKg}
                  onChange={(e) => setCostPerKg(e.target.value)}
                />
              </Field>
            </div>
            {Number(kilograms) > 0 && (
              <p className="text-sm text-muted-foreground">
                Añade{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {(Number(kilograms) * 1000).toLocaleString()} g
                </span>{" "}
                a {type} · {color || "…"}.
              </p>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleRestock}>Confirmar reabastecimiento</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function StatCard({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          <span className={warn ? "text-amber-600 dark:text-amber-400" : undefined}>{value}</span>
        </CardTitle>
      </CardHeader>
    </Card>
  )
}
