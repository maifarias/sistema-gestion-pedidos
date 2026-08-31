import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type OrderStatus, statusLabels } from "@/lib/mock-data"

const styles: Partial<Record<OrderStatus, string>> = {
  FALTA_CONFIRMACION:
    "bg-slate-100 text-slate-800 dark:bg-slate-500/15 dark:text-slate-300",
  MANDAR_DISEÑO:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  MANDAR_IMPRIMIR:
    "bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300",
  COORDINAR_ENTREGA:
    "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  ENTREGA_COORDINADA:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-300",
  ENTREGADO:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const badgeStyle = styles[status] || "bg-slate-100 text-slate-800 dark:bg-slate-500/15 dark:text-slate-300"
  return (
    <Badge variant="secondary" className={cn("border-transparent font-medium", badgeStyle)}>
      {statusLabels[status]}
    </Badge>
  )
}
