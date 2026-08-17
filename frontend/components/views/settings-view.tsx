"use client"

import * as React from "react"
import { toast } from "sonner"
import { SaveIcon, ClockIcon, PenToolIcon, TrendingUpIcon, DropletIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useData } from "@/components/dashboard/data-context"
import { type Settings } from "@/lib/mock-data"

export function SettingsView() {
  const { settings, updateSettings } = useData()
  const [form, setForm] = React.useState<Settings>(settings)

  React.useEffect(() => {
    setForm(settings)
  }, [settings])

  function set<K extends keyof Settings>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: Number(value) || 0 }))
  }

  function handleSave() {
    updateSettings(form)
    toast.success("Configuración guardada", { description: "Las constantes de precios se han actualizado en todo el estudio." })
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Constantes de Precios</CardTitle>
          <CardDescription>
            Estos valores determinan cada presupuesto automático en la pantalla de Presupuesto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <MoneyField
                icon={ClockIcon}
                label="Costo de Impresión por Hora"
                prefix="$"
                suffix="/ h"
                value={form.printCostPerHour}
                onChange={(v) => set("printCostPerHour", v)}
                description="Tiempo de máquina y energía."
              />
              <MoneyField
                icon={PenToolIcon}
                label="Costo de Diseño por Hora"
                prefix="$"
                suffix="/ h"
                value={form.designCostPerHour}
                onChange={(v) => set("designCostPerHour", v)}
                description="Modelado y preparación."
              />
            </div>

            <Separator />

            <Field>
              <FieldLabel>
                <TrendingUpIcon className="size-4 text-muted-foreground" />
                Multiplicador de Margen de Ganancia
              </FieldLabel>
              <InputGroup>
                <InputGroupInput
                  type="number"
                  min={1}
                  step="0.1"
                  value={form.profitMargin}
                  onChange={(e) => set("profitMargin", e.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>×</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                Precio final = (material + impresión + diseño) × este valor.
              </FieldDescription>
            </Field>

            <Separator />

            <div className="grid gap-5 sm:grid-cols-2">
              <MoneyField
                icon={DropletIcon}
                label="Costo Base PLA"
                prefix="$"
                suffix="/ kg"
                value={form.baseCostPLA}
                onChange={(v) => set("baseCostPLA", v)}
                description="Valor predeterminado si no se elige bobina."
              />
              <MoneyField
                icon={DropletIcon}
                label="Costo Base PLA Silk"
                prefix="$"
                suffix="/ kg"
                value={form.baseCostPLASilk}
                onChange={(v) => set("baseCostPLASilk", v)}
                description="Valor predeterminado para filamento premium."
              />
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button onClick={handleSave}>
            <SaveIcon data-icon="inline-start" />
            Guardar Configuración
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function MoneyField({
  icon: Icon,
  label,
  prefix,
  suffix,
  value,
  onChange,
  description,
}: {
  icon: React.ElementType
  label: string
  prefix: string
  suffix: string
  value: number
  onChange: (value: string) => void
  description: string
}) {
  return (
    <Field>
      <FieldLabel>
        <Icon className="size-4 text-muted-foreground" />
        {label}
      </FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>{prefix}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          type="number"
          min={0}
          step="0.5"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>{suffix}</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription>{description}</FieldDescription>
    </Field>
  )
}
