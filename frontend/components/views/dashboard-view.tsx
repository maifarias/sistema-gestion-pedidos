"use client"

import {
  ClockIcon,
  CheckCircle2Icon,
  DollarSignIcon,
  TruckIcon,
  MapPinIcon,
  ArrowUpRightIcon,
} from "lucide-react"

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
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { useData } from "@/components/dashboard/data-context"
import { formatCurrency } from "@/lib/mock-data"

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
  })
}

export function DashboardView() {
  const { orders } = useData()

  const pending = orders.filter((o) => o.status === "MANDAR_DISEÑO").length
  const upcomingDeliveries = orders
    .filter(o => o.deliveryInfo && o.status !== "ENTREGADO")
    .map(o => ({
      id: o.id,
      date: o.deliveryInfo!.date,
      client: o.client,
      address: o.deliveryInfo!.address || "Punto de encuentro"
    }))
    // Las ordenamos por fecha (las más próximas arriba)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const confirmed = orders.filter((o) => ["COORDINAR_ENTREGA", "ENTREGA_COORDINADA", "ENTREGADO"].includes(o.status)).length
  const revenue = orders
    .filter((o) => o.status !== "MANDAR_DISEÑO")
    .reduce((sum, o) => sum + o.total, 0)

  const stats = [
    {
      label: "Pedidos Pendientes",
      value: String(pending),
      hint: "Esperando diseño o impresión",
      icon: ClockIcon,
      accent: "text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/15",
    },
    {
      label: "Pedidos Confirmados",
      value: String(confirmed),
      hint: "Listos o entregados",
      icon: CheckCircle2Icon,
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/15",
    },
    {
      label: "Ingresos del Mes",
      value: formatCurrency(revenue),
      hint: "Agosto 2026",
      icon: DollarSignIcon,
      accent: "text-primary bg-accent",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardDescription>{stat.label}</CardDescription>
                <span className={`flex size-9 items-center justify-center rounded-lg ${stat.accent}`}>
                  <stat.icon className="size-4.5" />
                </span>
              </div>
              <CardTitle className="text-3xl font-semibold tracking-tight tabular-nums">
                {stat.value}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowUpRightIcon className="size-3.5 text-emerald-500" />
                {stat.hint}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Cola de Impresión</CardTitle>
            <CardDescription>Pedidos activos que requieren atención en el taller.</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Cliente</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="pr-6 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders
                  // Filtramos: SOLO mostramos los que NO tienen entrega coordinada o ya entregada
                  .filter(o => o.status !== "ENTREGA_COORDINADA" && o.status !== "ENTREGADO")
                  .slice(0, 6)
                  .map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="pl-6">
                      <div className="flex flex-col">
                        <span className="font-medium">{order.client}</span>
                        <span className="text-xs text-muted-foreground">{order.items[0]?.productName || "Producto"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(order.date)}</TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="pr-6 text-right font-medium tabular-nums">
                      {formatCurrency(order.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TruckIcon className="size-4 text-muted-foreground" />
              <CardTitle>Próximas Entregas</CardTitle>
            </div>
            <CardDescription>Envíos y retiros programados.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {upcomingDeliveries.map((delivery) => (
                <li
                  key={delivery.id}
                  className="flex items-start gap-3 rounded-lg border p-3"
                >
                  <div className="flex flex-col items-center rounded-md bg-muted px-2.5 py-1 text-center">
                    <span className="text-xs font-semibold uppercase text-muted-foreground">
                      {new Date(delivery.date + "T00:00:00").toLocaleDateString("en-US", { month: "short" })}
                    </span>
                    <span className="text-base font-semibold leading-none tabular-nums">
                      {new Date(delivery.date + "T00:00:00").getDate()}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium">{delivery.client}</span>
                    <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                      <MapPinIcon className="size-3 shrink-0" />
                      {delivery.address}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <Badge variant="outline" className="mt-4 w-full justify-center py-1.5">
              {upcomingDeliveries.length} deliveries scheduled
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
