"use client"

import * as React from "react"
import {
  type Category,
  type Filament,
  type FilamentType,
  type Order,
  type OrderStatus,
  type Settings,
  type Delivery,
  initialCategories,
  initialFilaments,
  initialOrders,
  initialSettings,
  initialDeliveries,
} from "@/lib/mock-data"

export type NewOrderInput = {
  clientName: string
  clientSurname: string
  clientPhone: string
  clientAddress: string
  variantId: string
  filamentId: string
  quantity: number
  description: string
  total: number
  discount?: number
}

type DataContextValue = {
  orders: Order[]
  categories: Category[]
  filaments: Filament[]
  settings: Settings
  deliveries: Delivery[]
  addOrder: (input: NewOrderInput) => void
  addCategory: (name: string) => void
  addModel: (categoryId: string, name: string, designHours: number) => void
  addVariant: (
    categoryId: string,
    modelId: string,
    variant: { name: string; dimensions: string; printHours: number; grams: number },
  ) => void
  restockFilament: (type: FilamentType, color: string, kilograms: number, costPerKg: number) => void
  updateSettings: (settings: Settings) => void
  addDeliveryToOrder: (orderId: string, deliveryType: string, location: string, date: string, time: string) => void
  updateOrderStatus: (orderId: string, status: OrderStatus) => void
}

const DataContext = React.createContext<DataContextValue | null>(null)
addDeliveryToOrder: (orderId: string, deliveryType: string, location: string, date: string, time: string) => void

function id(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = React.useState<Order[]>(initialOrders)
  const [categories, setCategories] = React.useState<Category[]>(initialCategories)
  const [filaments, setFilaments] = React.useState<Filament[]>(initialFilaments)
  const [settings, setSettings] = React.useState<Settings>(initialSettings)

  React.useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/configuracion`)
      .then((res) => res.json())
      .then((data) => {
        setSettings({
          printCostPerHour: data.costoHoraImpresion,
          designCostPerHour: data.costoHoraDiseño,
          profitMargin: data.porcentajeGanancia,
          baseCostPLA: data.costoFilamentoNormal,
          baseCostPLASilk: data.costoFilamentoSilk,
        })
      })
      .catch((err) => console.error("Error cargando configuración:", err))
  }, [])

  React.useEffect(() => {
    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categorias`).then((res) => res.json()),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/modelos`).then((res) => res.json()),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/variantes`).then((res) => res.json()),
    ])
      .then(([cats, mods, vars]) => {
        // Armamos el árbol conectando las piezas por sus IDs
        const categoriasArmadas = cats.map((c: any) => {
          // Filtramos los modelos que pertenecen a esta categoría
          const modelosDeCat = mods.filter((m: any) => m.categoria && m.categoria.id === c.id)
          const modelosConVariantes = modelosDeCat.map((m: any) => {
            // Filtramos las variantes que pertenecen a este modelo
            const variantesDeMod = vars.filter((v: any) => v.modelo && v.modelo.id === m.id)
            return {
              id: String(m.id),
              name: m.descripcion,
              designHours: m.horasDisenoNecesarias,
              variants: variantesDeMod.map((v: any) => ({
                id: String(v.id),
                name: v.descripcion || `Variante ${v.id}`, // Usamos la descripción guardada
                dimensions: `${v.ancho}x${v.alto}x${v.profundidad} cm`,
                printHours: v.horasNecesarias,
                designHours: m.horasDisenoNecesarias, // Las horas de diseño vienen del modelo padre
                grams: v.gramosNecesarios,
              })),
            }
          })
          return {
            id: String(c.id),
            name: c.descripcion,
            models: modelosConVariantes,
          }
        })
        setCategories(categoriasArmadas)
      })
      .catch((err) => console.error("Error cargando catálogo:", err))
  }, [])

  React.useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/filamentos`)
      .then((res) => res.json())
      .then((data) => {
        const filamentosArmados = data.map((f: any) => ({
          id: String(f.id),
          // Convertimos PLA_SILK al formato que usa la web
          type: f.tipo === "PLA_SILK" ? "PLA Silk" : f.tipo,
          color: f.color,
          grams: f.gramosDisponibles,
          costPerKg: f.costoPorKg,
        }))
        setFilaments(filamentosArmados)
      })
      .catch((err) => console.error("Error cargando filamentos:", err))
  }, [])
  
  const [deliveries] = React.useState<Delivery[]>(initialDeliveries)

  const addOrder = React.useCallback((input: NewOrderInput) => {
    // 1. Primero creamos el Cliente en MySQL
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clientes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: input.clientName,
        apellido: input.clientSurname,
        celular: input.clientPhone,
        domicilio: input.clientAddress
      })
    })
      .then((res) => res.json())
      .then((cliente) => {
        // 2. Luego creamos el Pedido vinculándolo al Cliente
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pedidos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clienteId: cliente.id,
            items: [
              {
                varianteId: Number(input.variantId),
                filamentoId: Number(input.filamentId),
                cantidad: input.quantity,
                observaciones: input.description,
                descuento: input.discount || 0,
              },
            ],
          }),
        })
          .then((res) => res.json())
          .then((pedido) => {
            // 3. Actualizamos la memoria de React para que el pedido aparezca en el Dashboard principal
            setOrders((prev) => [
              {
                id: `ORD-${pedido.id}`,
                client: `${cliente.nombre} ${cliente.apellido}`,
                date: new Date().toISOString().slice(0, 10),
                status: "MANDAR_DISEÑO",
                total: input.total,
                address: cliente.domicilio || "—",
                items: (pedido.detallesPedido || []).map((detalle: any) => ({
                  productName: detalle.varianteModelo?.modelo?.descripcion || "Producto",
                  quantity: detalle.cantidad,
                  unitPrice: detalle.precioUnitario,
                  observations: detalle.observaciones || "",
                })),
              },
              ...prev,
            ])
          })
      })
      .catch((err) => console.error("Error creando pedido:", err))
  }, [])

  const updateOrderStatus = React.useCallback((orderId: string, status: OrderStatus) => {
  const idReal = orderId.replace("ORD-", "") // Le quitamos el ORD- para que Java entienda
  
  // Le enviamos a Java solamente el estado (ej. "MANDAR_IMPRIMIR")
  fetch(`http://localhost:8081/api/pedidos/${idReal}/estado`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(status),
  })
    .then((res) => {
      if (res.ok) {
        // Si Java dice Ok, actualizamos la lista visual al instante
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        )
      }
    })
    .catch((err) => console.error("Error cambiando estado:", err))
  }, [])

  const addCategory = React.useCallback((name: string) => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categorias`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ descripcion: name, costoInsumoBase: 0 }),
    })
      .then((res) => res.json())
      .then((data) => {
        setCategories((prev) => [...prev, { id: String(data.id), name: data.descripcion, models: [] }])
      })
  }, [])

  const addModel = React.useCallback((categoryId: string, name: string, designHours: number) => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/modelos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        descripcion: name,
        esPersonalizado: false,
        horasDisenoNecesarias: designHours, // Acá mandamos el valor real
        categoria: { id: Number(categoryId) },
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === categoryId ? { ...c, models: [...c.models, { id: String(data.id), name: data.descripcion, designHours: designHours, variants: [] }] } : c
          )
        )
      })
  }, [])

  const addVariant = React.useCallback(
    (
      categoryId: string,
      modelId: string,
      variant: { name: string; dimensions: string; printHours: number; grams: number }
    ) => {
      const dims = variant.dimensions.split("x").map(d => Number(d.replace(',', '.')))
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/variantes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          descripcion: variant.name,
          ancho: dims[0] || 0,
          alto: dims[1] || 0,
          profundidad: dims[2] || 0,
          gramosNecesarios: variant.grams,
          horasNecesarias: variant.printHours,
          modelo: { id: Number(modelId) },
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          setCategories((prev) =>
            prev.map((c) =>
              c.id === categoryId
                ? {
                    ...c,
                    models: c.models.map((m) =>
                      m.id === modelId
                        ? {
                            ...m,
                            variants: [
                              ...m.variants,
                              {
                                id: String(data.id),
                                name: data.descripcion,
                                dimensions: `${data.ancho}x${data.alto}x${data.profundidad} cm`,
                                printHours: data.horasNecesarias,
                                designHours: m.designHours || 0, // Hereda visualmente el del modelo
                                grams: data.gramosNecesarios,
                              },
                            ],
                          }
                        : m
                    ),
                  }
                : c
            )
          )
        })
    },
    [categories]
  )

  const restockFilament = React.useCallback(
    (type: FilamentType, color: string, kilograms: number, costPerKg: number) => {
      const addedGrams = kilograms * 1000
      
      // Buscar si ya existe uno igual en el estado actual de React
      const existing = filaments.find(
        (f) => f.type === type && f.color.toLowerCase() === color.toLowerCase()
      )
      if (existing) {
        // Si existe, le sumamos los gramos mediante PUT
        const nuevosGrams = existing.grams + addedGrams
        const nuevoCosto = costPerKg || existing.costPerKg
        fetch(`http://localhost:8081/api/filamentos/${existing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            marca: "Grilon3", // O la marca que uses por defecto
            tipo: type === "PLA Silk" ? "PLA_SILK" : type,
            color: color,
            gramosDisponibles: nuevosGrams,
            costoPorKg: nuevoCosto,
          }),
        })
          .then((res) => res.json())
          .then(() => {
            setFilaments((prev) =>
              prev.map((f) => (f.id === existing.id ? { ...f, grams: nuevosGrams, costPerKg: nuevoCosto } : f))
            )
          })
      } else {
        // Si no existe, creamos uno nuevo mediante POST
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/filamentos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            marca: "Grilon3",
            tipo: type === "PLA Silk" ? "PLA_SILK" : type,
            color: color,
            gramosDisponibles: addedGrams,
            costoPorKg: costPerKg || (type === "PLA" ? 18000 : 25000),
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            setFilaments((prev) => [
              ...prev,
              {
                id: String(data.id),
                type: type,
                color: data.color,
                grams: data.gramosDisponibles,
                costPerKg: data.costoPorKg,
              },
            ])
          })
      }
    },
    [filaments] // ¡IMPORTANTE! Ahora depende de filaments para poder buscarlo
  )

  React.useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/pedidos`)
      .then((res) => res.json())
      .then((data) => {
        const pedidosArmados = data.map((p: any) => {
          // Extraemos el primer producto para mostrarlo en el resumen
          const detalle = p.detallesPedido?.[0]
          let productDesc = "Pedido Personalizado"
          
          if (detalle && detalle.varianteModelo && detalle.varianteModelo.modelo) {
            productDesc = `${detalle.varianteModelo.modelo.descripcion} (Variante ${detalle.varianteModelo.id})`
          }
          return {
            id: `ORD-${p.id}`,
            client: `${p.cliente.nombre} ${p.cliente.apellido}`.trim(),
            date: p.fecha.slice(0, 10), // Tomamos solo YYYY-MM-DD
            status: p.estado,
            total: p.precioTotal,
            address: p.cliente.domicilio || "—",
            items: (p.detallesPedido || []).map((detalle: any) => ({
              productName: detalle.varianteModelo?.modelo?.descripcion || "Producto",
              quantity: detalle.cantidad,
              unitPrice: detalle.precioUnitario,
              observations: detalle.observaciones || "",
            })),
            deliveryInfo: p.entrega ? {
              type: p.entrega.tipo === "PUNTO_DE_RETIRO" ? "Punto de Encuentro" : 
                    p.entrega.tipo === "MOTO_DOMICILIO" ? "Moto Envío" : "Correo",
              address: p.entrega.direccion || "",
              date: p.entrega.fechaYhora ? p.entrega.fechaYhora.slice(0, 10) : "",
              time: p.entrega.fechaYhora ? p.entrega.fechaYhora.slice(11, 16) : "",
              status: "Coordinada"
            } : undefined,
          }
        })
        
        // Invertimos la lista (.reverse()) para que los pedidos más nuevos salgan arriba de todo
        setOrders(pedidosArmados.reverse())
      })
      .catch((err) => console.error("Error cargando pedidos:", err))
  }, [])

  const updateSettings = React.useCallback((next: Settings) => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/configuracion`, {
      method: "POST", // Tu controlador usa POST para guardar/actualizar
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: 1,
        costoHoraImpresion: next.printCostPerHour,
        costoHoraDiseño: next.designCostPerHour,
        porcentajeGanancia: next.profitMargin,
        costoFilamentoNormal: next.baseCostPLA,
        costoFilamentoSilk: next.baseCostPLASilk,
      }),
    })
      .then((res) => {
        if (res.ok) setSettings(next) // Si el backend responde OK, actualizamos la vista
      })
      .catch((err) => console.error("Error guardando configuración:", err))
  }, [])

    const addDeliveryToOrder = React.useCallback(
    (orderId: string, deliveryType: string, location: string, date: string, time: string) => {
      // 1. Traducimos los textos al formato Enum que espera tu backend Java
      let tipoEnum = "CORREO"
      if (deliveryType === "Punto de Encuentro") tipoEnum = "PUNTO_DE_RETIRO"
      if (deliveryType === "Moto Envío") tipoEnum = "MOTO_DOMICILIO"

      const idReal = orderId.replace("ORD-", "") // Quitamos el prefijo visual
      const fechaYhoraIso = `${date}T${time}:00`

      // 2. Enviamos al nuevo endpoint
      fetch(`http://localhost:8081/api/pedidos/${idReal}/entrega`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: tipoEnum,
          estado: "COORDINADA",
          fechaYhora: fechaYhoraIso,
          direccion: location,
        }),
      })
        .then((res) => {
          if (res.ok) {
            // 3. Actualizamos la memoria visual
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? {
                      ...o,
                      deliveryInfo: {
                        type: deliveryType,
                        address: location,
                        date: date,
                        time: time,
                        status: "Coordinada",
                      },
                    }
                  : o
              )
            )
          }
        })
        .catch((err) => console.error("Error guardando entrega:", err))
    },
    []
  )

  const value = React.useMemo<DataContextValue>(
    () => ({
      orders,
      categories,
      filaments,
      settings,
      deliveries,
      addOrder,
      addCategory,
      addModel,
      addVariant,
      restockFilament,
      updateSettings,
      addDeliveryToOrder,
      updateOrderStatus,
    }),
    [orders, categories, filaments, settings, deliveries, addOrder, addCategory, addModel, addVariant, restockFilament, updateSettings, addDeliveryToOrder, updateOrderStatus],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = React.useContext(DataContext)
  if (!ctx) throw new Error("useData must be used within DataProvider")
  return ctx
}
