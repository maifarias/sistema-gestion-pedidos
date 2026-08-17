"use client"

import * as React from "react"
import { PlusIcon, FileTextIcon } from "lucide-react"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { DataProvider } from "@/components/dashboard/data-context"
import { AppSidebar, type ViewId } from "@/components/dashboard/app-sidebar"
import { ThemeToggle } from "@/components/dashboard/theme-toggle"
import { DashboardView } from "@/components/views/dashboard-view"
import { PresupuestoView } from "@/components/views/presupuesto-view"
import { CatalogView } from "@/components/views/catalog-view"
import { InventoryView } from "@/components/views/inventory-view"
import { SettingsView } from "@/components/views/settings-view"
import { OrdersView } from "@/components/views/orders-view"

const meta: Record<ViewId, { title: string; subtitle: string }> = {
  dashboard: { title: "Panel Principal", subtitle: "Resumen de tu taller de impresión 3D." },
  orders: { title: "Historial de Pedidos", subtitle: "Revisa y administra tus pedidos." },
  presupuesto: { title: "Presupuesto", subtitle: "Arma un presupuesto y crea pedidos." },
  catalog: { title: "Catálogo de Productos", subtitle: "Gestiona categorías, modelos y variantes." },
  inventory: { title: "Inventario de Filamentos", subtitle: "Controla tus rollos y agrega stock." },
  settings: { title: "Configuración", subtitle: "Constantes de precios del sistema." },
}

export default function Page() {
  return (
    <DataProvider>
      <Shell />
    </DataProvider>
  )
}

function Shell() {
  const [view, setView] = React.useState<ViewId>("dashboard")
  const current = meta[view]

  return (
    <SidebarProvider>
      <AppSidebar active={view} onNavigate={setView} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-5" />
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold leading-tight">{current.title}</h1>
            <p className="hidden text-xs text-muted-foreground leading-tight sm:block">
              {current.subtitle}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setView("catalog")}
            >
              <PlusIcon data-icon="inline-start" />
              Nuevo Producto
            </Button>
            <Button size="sm" onClick={() => setView("presupuesto")}>
              <FileTextIcon data-icon="inline-start" />
              Nuevo Pedido
            </Button>
            <Separator orientation="vertical" className="h-5" />
            <ThemeToggle />
          </div>
        </header>
        <div className="flex-1 p-4 md:p-6">
          {view === "dashboard" && <DashboardView />}
          {view === "presupuesto" && (
            <PresupuestoView onCreated={() => setView("dashboard")} />
          )}
          {view === "orders" && <OrdersView />}
          {view === "catalog" && <CatalogView />}
          {view === "inventory" && <InventoryView />}
          {view === "settings" && <SettingsView />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
