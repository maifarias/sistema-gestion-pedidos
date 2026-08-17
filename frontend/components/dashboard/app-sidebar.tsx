"use client"

import {
  LayoutDashboardIcon,
  FileTextIcon,
  PackageIcon,
  BoxesIcon,
  SettingsIcon,
  BoxIcon,
  ListIcon,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export type ViewId = "dashboard" | "orders" | "presupuesto" | "catalog" | "inventory" | "settings"

const nav: { id: ViewId; label: string; icon: React.ElementType; group: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboardIcon, group: "Resumen" },
  { id: "orders", label: "Historial de Pedidos", icon: ListIcon, group: "Operaciones" },
  { id: "presupuesto", label: "Presupuesto", icon: FileTextIcon, group: "Operaciones" },
  { id: "catalog", label: "Catálogo", icon: PackageIcon, group: "Operaciones" },
  { id: "inventory", label: "Inventario", icon: BoxesIcon, group: "Operaciones" },
  { id: "settings", label: "Configuración", icon: SettingsIcon, group: "Sistema" },
]

const groups = ["Resumen", "Operaciones", "Sistema"]

export function AppSidebar({
  active,
  onNavigate,
}: {
  active: ViewId
  onNavigate: (id: ViewId) => void
}) {
  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2.5 px-1 py-1.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BoxIcon className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight">Forjadora</span>
            <span className="text-xs text-muted-foreground leading-tight">Taller de Impresión 3D</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group}>
            <SidebarGroupLabel>{group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {nav
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={active === item.id}
                        onClick={() => onNavigate(item.id)}
                        tooltip={item.label}
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2.5 rounded-lg p-2">
          <Avatar className="size-8">
            <AvatarFallback className="bg-accent text-accent-foreground text-xs font-medium">
              CF
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium">Carla Forjadora</span>
            <span className="truncate text-xs text-muted-foreground">owner@forjadora.io</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
