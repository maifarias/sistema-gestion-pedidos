"use client"

import * as React from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useData } from "@/components/dashboard/data-context"

export function CatalogAddDialog({
  open,
  onOpenChange,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: (message: string) => void
}) {
  const { categories, addCategory, addModel, addVariant } = useData()
  const [tab, setTab] = React.useState("category")

  // Category
  const [categoryName, setCategoryName] = React.useState("")

  // Model
  const [modelCategoryId, setModelCategoryId] = React.useState("")
  const [modelName, setModelName] = React.useState("")
  const [modelDesign, setModelDesign] = React.useState("")

  // Variant
  const [varCategoryId, setVarCategoryId] = React.useState("")
  const [varModelId, setVarModelId] = React.useState("")
  const [varName, setVarName] = React.useState("")
  const [varDimensions, setVarDimensions] = React.useState("")
  const [varPrint, setVarPrint] = React.useState("")
  const [varGrams, setVarGrams] = React.useState("")

  const varCategory = categories.find((c) => c.id === varCategoryId)
  const varModel = varCategory?.models.find((m) => m.id === varModelId)
  const modelCategory = categories.find((c) => c.id === modelCategoryId)

  function reset() {
    setCategoryName("")
    setModelCategoryId("")
    setModelName("")
    setModelDesign("")
    setVarCategoryId("")
    setVarModelId("")
    setVarName("")
    setVarDimensions("")
    setVarPrint("")
    setVarGrams("")
  }

  function submitCategory() {
    if (!categoryName.trim()) return
    addCategory(categoryName.trim())
    onDone(`Category "${categoryName.trim()}" added`)
    reset()
  }

  function submitModel() {
    if (!modelCategoryId || !modelName.trim()) return
    // Usamos el .replace para evitar tu bug de la coma
    addModel(modelCategoryId, modelName.trim(), Number(modelDesign.replace(',', '.')) || 0)
    onDone(`Model "${modelName.trim()}" added`)
    reset()
  }

  function submitVariant() {
    if (!varCategoryId || !varModelId || !varName.trim()) return
    addVariant(varCategoryId, varModelId, {
      name: varName.trim(),
      dimensions: varDimensions.trim() || "—",
      printHours: Number(varPrint.replace(',', '.')) || 0,
      grams: Number(varGrams) || 0,
    })
    onDone(`Variante "${varName.trim()}" añadida`)
    reset()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Añadir al catálogo</DialogTitle>
          <DialogDescription>
            Crea una nueva categoría, modelo o variante de impresión.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full">
            <TabsTrigger value="category">Categoría</TabsTrigger>
            <TabsTrigger value="model">Modelo</TabsTrigger>
            <TabsTrigger value="variant">Variante</TabsTrigger>
          </TabsList>

          <TabsContent value="category" className="pt-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="cat-name">Nombre de la categoría</FieldLabel>
                <Input
                  id="cat-name"
                  placeholder="Ej. Llaveros"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
              </Field>
            </FieldGroup>
            <Button className="mt-4 w-full" onClick={submitCategory} disabled={!categoryName.trim()}>
              Añadir categoría
            </Button>
          </TabsContent>

          <TabsContent value="model" className="pt-4">
            <FieldGroup>
              <Field>
                <FieldLabel>Categoría</FieldLabel>
                <Select value={modelCategoryId} onValueChange={(v) => setModelCategoryId(v as string)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Seleccionar categoría">
                      {() => modelCategory?.name ?? "Seleccionar categoría"}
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
                <FieldLabel htmlFor="model-name">Nombre del modelo</FieldLabel>
                <Input
                  id="model-name"
                  placeholder="Ej. Figura de superhéroe"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="model-design">Diseño (h)</FieldLabel>
                <Input
                  id="model-design"
                  type="number"
                  min={0}
                  step="0.5"
                  value={modelDesign}
                  onChange={(e) => setModelDesign(e.target.value)}
                />
              </Field>
            </FieldGroup>
            <Button
              className="mt-4 w-full"
              onClick={submitModel}
              disabled={!modelCategoryId || !modelName.trim()}
            >
              Añadir modelo
            </Button>
          </TabsContent>

          <TabsContent value="variant" className="pt-4">
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Categoría</FieldLabel>
                  <Select
                    value={varCategoryId}
                    onValueChange={(v) => {
                      setVarCategoryId(v as string)
                      setVarModelId("")
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Categoría">
                        {() => varCategory?.name ?? "Categoría"}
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
                  <Select value={varModelId} onValueChange={(v) => setVarModelId(v as string)} disabled={!varCategory}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Modelo">
                        {() => varModel?.name ?? "Modelo"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {varCategory?.models.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="var-name">Nombre de la variante</FieldLabel>
                <Input id="var-name" placeholder="Ej. Grande" value={varName} onChange={(e) => setVarName(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="var-dim">Dimensiones</FieldLabel>
                <Input id="var-dim" placeholder="90 × 60 × 45 mm" value={varDimensions} onChange={(e) => setVarDimensions(e.target.value)} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field>
                  <FieldLabel htmlFor="var-print">Impresión (h)</FieldLabel>
                  <Input id="var-print" type="number" min={0} step="0.5" value={varPrint} onChange={(e) => setVarPrint(e.target.value)} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="var-grams">Gramos</FieldLabel>
                  <Input id="var-grams" type="number" min={0} value={varGrams} onChange={(e) => setVarGrams(e.target.value)} />
                </Field>
              </div>
            </FieldGroup>
            <Button
              className="mt-4 w-full"
              onClick={submitVariant}
              disabled={!varCategoryId || !varModelId || !varName.trim()}
            >
              Add Variant
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
