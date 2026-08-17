import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type OrderStatus, statusLabels } from "@/lib/mock-data"

const styles: Record<OrderStatus, string> = {
  MANDAR_DISEÑO:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  EN_PRODUCCION:
    "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  CONFIRMADO:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant="secondary" className={cn("border-transparent font-medium", styles[status])}>
      {statusLabels[status]}
    </Badge>
  )
}
