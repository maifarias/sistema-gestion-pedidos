"use client"

import * as React from "react"
import { useData } from "@/components/dashboard/data-context"
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Order } from "@/lib/mock-data"


export function OrdersView() {
    const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null)
    const { orders, addDeliveryToOrder, updateOrderStatus } = useData()

    // Estados para coordinar la entrega
    const [isCoordinating, setIsCoordinating] = React.useState(false)
    const [deliveryType, setDeliveryType] = React.useState("Punto de Encuentro")
    const [deliveryLocation, setDeliveryLocation] = React.useState("")
    const [deliveryDate, setDeliveryDate] = React.useState("")
    const [deliveryTime, setDeliveryTime] = React.useState("")

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Historial de Pedidos</h1>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Entrega</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow 
                key={order.id} 
                onClick={() => setSelectedOrder(order)} 
                className="cursor-pointer hover:bg-muted/50"
              >
                <TableCell>{order.date}</TableCell>
                <TableCell>
                  <div className="font-medium">
                    {order.items && order.items.length > 0 ? order.items[0].productName : "Pedido vacío"}
                    {order.items && order.items.length > 1 && ` (+${order.items.length - 1} más)`}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Cant: {order.items ? order.items.reduce((suma, item) => suma + item.quantity, 0) : 0}
                  </div>
                </TableCell>
                <TableCell>{order.client}</TableCell>
                <TableCell className="text-right font-medium">
                  ${order.total.toFixed(2)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{order.status}</Badge>
                  {/* Aquí luego agregaremos el botón para cambiar estado */}
                </TableCell>
                <TableCell>
                  {order.deliveryInfo ? (
                    <div className="text-sm">
                      <span className="font-medium">{order.deliveryInfo.type}</span>
                      <div className="text-xs text-muted-foreground">
                        {order.deliveryInfo.date} a las {order.deliveryInfo.time}
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">No coordinada</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Detalle del Pedido {selectedOrder.id}</DialogTitle>
              </DialogHeader>
              
              <div className="flex flex-col gap-4 py-4">
                {/* Sección Cliente */}
                <div>
                  <h4 className="font-semibold">Cliente</h4>
                  <p className="text-sm">{selectedOrder.client}</p>
                </div>
                
                {/* Sección Ítems */}
                <div>
                  <h4 className="font-semibold mb-2">Ítems Impresos</h4>
                  <ul className="text-sm space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between border-b pb-1">
                        <span>{item.quantity}x {item.productName} 
                           {item.observations && <span className="text-muted-foreground block text-xs">Nota: {item.observations}</span>}
                        </span>
                        <span className="font-medium">${item.unitPrice * item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                                {/* Sección Entrega */}
                <div className="mt-2 border-t pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Logística y Entrega</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Estado:</span>
                      <select 
                        className="border rounded-md px-2 py-1 text-xs bg-background font-medium"
                        value={selectedOrder.status}
                        onChange={(e) => {
                          const nuevoEstado = e.target.value as any
                          // 1. Lo mandamos a la Base de Datos
                          updateOrderStatus(selectedOrder.id, nuevoEstado)
                          // 2. Lo actualizamos en la pantallita abierta
                          setSelectedOrder({ ...selectedOrder, status: nuevoEstado })
                        }}
                      >
                        <option value="MANDAR_DISEÑO">Mandar Diseño</option>
                        <option value="MANDAR_IMPRIMIR">Mandar a Imprimir</option>
                        <option value="COORDINAR_ENTREGA">Coordinar Entrega</option>
                        <option value="ENTREGA_COORDINADA">Entrega Coordinada</option>
                        <option value="ENTREGADO">Entregado</option>
                      </select>
                    </div>
                  </div>

                  {selectedOrder.deliveryInfo ? (
                    // Si YA HAY una entrega coordinada, mostramos el resumen
                    <div className="bg-primary/5 p-3 rounded-md text-sm border border-primary/20">
                      <p><span className="font-semibold">Modo:</span> {selectedOrder.deliveryInfo.type}</p>
                      <p><span className="font-semibold">Lugar:</span> {selectedOrder.deliveryInfo.address || "No especificado"}</p>
                      <p><span className="font-semibold">Cuándo:</span> {selectedOrder.deliveryInfo.date} a las {selectedOrder.deliveryInfo.time}</p>
                    </div>
                  ) : !isCoordinating ? (
                    // Si NO hay entrega, mostramos el botón para iniciar
                    <Button variant="outline" size="sm" onClick={() => setIsCoordinating(true)}>
                      Coordinar Entrega
                    </Button>
                  ) : (
                    // El Formulario de Coordinación
                    <div className="space-y-3 bg-muted/30 p-3 rounded-md border text-sm">
                      <div className="grid grid-cols-2 gap-2">
                        {/* Selector de Tipo */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-medium">Tipo de Envío</label>
                          <select 
                            className="border rounded-md px-2 py-1 bg-background"
                            value={deliveryType} 
                            onChange={(e) => {
                              setDeliveryType(e.target.value)
                              setDeliveryLocation("") // Limpiamos el lugar si cambia el tipo
                            }}
                          >
                            <option value="Punto de Encuentro">Punto de Encuentro</option>
                            <option value="Moto Envío">Moto Envío</option>
                            <option value="Correo">Correo</option>
                          </select>
                        </div>

                        {/* Input Dinámico según el Tipo */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-medium">
                            {deliveryType === "Punto de Encuentro" ? "Seleccionar Punto" : 
                             deliveryType === "Moto Envío" ? "Dirección" : "Sucursal (Opcional)"}
                          </label>
                          {deliveryType === "Punto de Encuentro" ? (
                            <select 
                              className="border rounded-md px-2 py-1 bg-background"
                              value={deliveryLocation} 
                              onChange={(e) => setDeliveryLocation(e.target.value)}
                            >
                              <option value="">Elegir...</option>
                              <option value="Estación Centro">Estación Centro</option>
                              <option value="Plaza San Martín">Plaza San Martín</option>
                              <option value="Shopping del Sol">Shopping del Sol</option>
                            </select>
                          ) : (
                            <input 
                              type="text" 
                              className="border rounded-md px-2 py-1 bg-background"
                              placeholder={deliveryType === "Moto Envío" ? "Calle 123..." : "Ej: Suc. Caballito"}
                              value={deliveryLocation}
                              onChange={(e) => setDeliveryLocation(e.target.value)}
                            />
                          )}
                        </div>

                        {/* Fecha */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-medium">Fecha</label>
                          <input 
                            type="date" 
                            className="border rounded-md px-2 py-1 bg-background"
                            value={deliveryDate}
                            onChange={(e) => setDeliveryDate(e.target.value)}
                          />
                        </div>

                        {/* Hora */}
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-medium">Horario</label>
                          <input 
                            type="time" 
                            className="border rounded-md px-2 py-1 bg-background"
                            value={deliveryTime}
                            onChange={(e) => setDeliveryTime(e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex justify-end gap-2 mt-2">
                        <Button variant="ghost" size="sm" onClick={() => setIsCoordinating(false)}>Cancelar</Button>
                        <Button 
                            size="sm" 
                            onClick={() => {
                                if (!deliveryDate || !deliveryTime) {
                                alert("Por favor completa la fecha y la hora")
                                return
                                }
                                addDeliveryToOrder(selectedOrder.id, deliveryType, deliveryLocation, deliveryDate, deliveryTime)
                                setSelectedOrder({
                                    ...selectedOrder,
                                    deliveryInfo: {
                                        type: deliveryType,
                                        address: deliveryLocation,
                                        date: deliveryDate,
                                        time: deliveryTime,
                                        status: "Coordinada"
                                    }
                                    })
                                setIsCoordinating(false) // Cierra el formulario
                            }}
                            >
                            Guardar Entrega
                            </Button>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
  )
}


