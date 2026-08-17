"use client"

import * as React from "react"
import { toast } from "sonner"
import { PlusIcon, LayersIcon, BoxIcon, FolderIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useData } from "@/components/dashboard/data-context"
import { CatalogAddDialog } from "@/components/views/catalog-add-dialog"

export function CatalogView() {
  const { categories } = useData()
  const [open, setOpen] = React.useState(false)

  const totalModels = categories.reduce((n, c) => n + c.models.length, 0)
  const totalVariants = categories.reduce(
    (n, c) => n + c.models.reduce((m, model) => m + model.variants.length, 0),
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between pb-2">
          <div className="flex flex-col gap-1.5">
            <CardTitle>Catálogo de Productos</CardTitle>
            <CardDescription>
              Gestiona las variantes, dimensiones y horas de impresión para cotizaciones precisas.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setOpen(true)}>
              <PlusIcon data-icon="inline-start" />
              Añadir Nuevo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Accordion multiple defaultValue={categories.slice(0, 1).map((c) => c.id)}>
            {categories.map((category) => (
              <AccordionItem key={category.id} value={category.id}>
                <AccordionTrigger>
                  <div className="flex items-center justify-between py-2 pl-4 pr-6">
                    <div className="flex items-center gap-3">
                      <FolderIcon className="size-4.5 text-muted-foreground" />
                      <span className="font-semibold text-foreground">{category.name}</span>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {category.models.length} modelos
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  {category.models.length === 0 ? (
                    <p className="px-2 py-4 text-sm text-muted-foreground">
                      No hay modelos aún. Usa &ldquo;Modelo / Variante&rdquo; para crear uno.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-4 pl-2 sm:pl-6">
                      {category.models.map((model) => (
                        <div key={model.id} className="rounded-lg border">
                          <div className="flex items-center gap-2 border-b bg-muted/40 px-4, py-2.5">
                            <BoxIcon className="size-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{model.name}</span>
                            <Badge variant="outline" className="ml-1">
                              {model.variants.length} variantes
                            </Badge>
                          </div>
                          {model.variants.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-muted-foreground">
                              No hay variantes definidas.
                            </p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="pl-4">Variante</TableHead>
                                  <TableHead>Dimensiones</TableHead>
                                  <TableHead className="text-right">Impresión (h)</TableHead>
                                  <TableHead className="text-right">Diseño (h)</TableHead>
                                  <TableHead className="pr-4 text-right">Gramos</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {model.variants.map((v) => (
                                  <TableRow key={v.id}>
                                    <TableCell className="pl-4 font-medium">{v.name}</TableCell>
                                    <TableCell className="text-muted-foreground">{v.dimensions}</TableCell>
                                    <TableCell className="text-right tabular-nums">{v.printHours} h</TableCell>
                                    <TableCell className="text-right tabular-nums">{v.designHours} h</TableCell>
                                    <TableCell className="pr-4 text-right tabular-nums">{v.grams} g</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <CatalogAddDialog
        open={open}
        onOpenChange={setOpen}
        onDone={(msg) => {
          toast.success(msg)
          setOpen(false)
        }}
      />
    </div>
  )
}
