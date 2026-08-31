"""
metrics.py — Cálculo de KPIs de negocio a partir de DataFrames de Pandas.

Cada función recibe un DataFrame (resultado de una query SQL procesada)
y devuelve un DataFrame o dict con las métricas calculadas.

El costo real se reconstruye desde los componentes usando la misma
fórmula que CalculadoraDePrecios.java del sistema de gestión:

    costo_material  = gramos_necesarios × precio_por_gramo(tipo_filamento)
    costo_impresion = horas_impresion   × conf_costo_hora_impresion
    costo_diseno    = horas_diseno      × conf_costo_hora_diseno
    costo_base      = costo_insumo_base
    costo_total     = costo_material + costo_impresion + costo_diseno + costo_base
    margen          = subtotal - (costo_total × cantidad)
"""

import pandas as pd
import numpy as np


# ---------------------------------------------------------------------------
# Helpers internos
# ---------------------------------------------------------------------------

def _calcular_costo_material(row: pd.Series) -> float:
    """Replica la lógica de CalculadoraDePrecios.java para el costo de material."""
    tipo = str(row.get("tipo_filamento", "")).upper().replace(" ", "_")
    gramos = row.get("gramos_necesarios", 0)

    if tipo == "PLA_SILK":
        return gramos * (row.get("conf_costo_silk_por_gramo", 0) / 1000.0)
    return gramos * (row.get("conf_costo_pla_por_gramo", 0) / 1000.0)


def calcular_costos(df: pd.DataFrame) -> pd.DataFrame:
    """
    Agrega columnas de costo desglosado y margen al DataFrame principal.

    Columnas agregadas:
        costo_material      — material según tipo de filamento
        costo_impresion     — horas máquina × tarifa
        costo_diseno        — horas diseño × tarifa
        costo_base          — costo de insumo base de la categoría
        costo_sin_material  — suma de costos sin material (útil para comparación con ML)
        costo_total         — suma de todos los componentes × cantidad
        margen              — subtotal − costo_total
        margen_pct          — margen como % de subtotal
        es_rentable         — bool: True si margen > 0
    """
    df = df.copy()

    df["costo_material"] = df.apply(_calcular_costo_material, axis=1) * df["cantidad"]
    df["costo_impresion"] = (
        df["horas_impresion"] * df["conf_costo_hora_impresion"] * df["cantidad"]
    )
    df["costo_diseno"] = (
        df["horas_diseno"] * df["conf_costo_hora_diseno"] * df["cantidad"]
    )
    df["costo_base"] = df["costo_insumo_base"] * df["cantidad"]

    df["costo_sin_material"] = df["costo_impresion"] + df["costo_diseno"] + df["costo_base"]
    df["costo_total"] = df["costo_material"] + df["costo_sin_material"]

    df["margen"] = df["subtotal"] - df["costo_total"]
    df["margen_pct"] = (df["margen"] / df["subtotal"].replace(0, np.nan)) * 100
    df["es_rentable"] = df["margen"] > 0

    return df


# ---------------------------------------------------------------------------
# KPIs globales
# ---------------------------------------------------------------------------

def calcular_kpis_globales(df: pd.DataFrame) -> dict:
    """
    Retorna los KPIs principales del negocio como un diccionario.

    Útil para la celda de resumen ejecutivo del notebook.
    """
    pedidos_unicos = df["pedido_id"].nunique()
    facturacion = df["subtotal"].sum()
    costo = df["costo_total"].sum()
    margen = df["margen"].sum()

    return {
        "Facturación total (ARS)":  round(facturacion, 2),
        "Costo total (ARS)":        round(costo, 2),
        "Margen total (ARS)":       round(margen, 2),
        "Margen (%)":               round((margen / facturacion * 100) if facturacion else 0, 1),
        "Pedidos totales":          pedidos_unicos,
        "Unidades vendidas":        int(df["cantidad"].sum()),
        "Ticket promedio (ARS)":    round(df.groupby("pedido_id")["subtotal"].sum().mean(), 2),
        "Clientes únicos":          df["cliente"].nunique(),
        "Productos distintos":      df["variante"].nunique(),
    }


# ---------------------------------------------------------------------------
# Análisis por producto
# ---------------------------------------------------------------------------

def calcular_margen_por_producto(df: pd.DataFrame) -> pd.DataFrame:
    """
    Agrupa por variante de producto y calcula métricas de rentabilidad.
    Si descripcion es null, usa el id como identificador.
    """
    df = df.copy()

    # Rellenar valores nulos en columnas de agrupación para no perder filas
    df["variante"]  = df["variante"].fillna("(sin descripción)").astype(str)
    df["modelo"]    = df["modelo"].fillna("(sin nombre)").astype(str)
    df["categoria"] = df["categoria"].fillna("(sin categoría)").astype(str)

    agrupado = df.groupby(["categoria", "modelo", "variante"]).agg(
        unidades_vendidas=("cantidad", "sum"),
        facturacion=("subtotal", "sum"),
        costo_total=("costo_total", "sum"),
        margen=("margen", "sum"),
    ).reset_index()

    agrupado["margen_pct"] = (
        agrupado["margen"] / agrupado["facturacion"].replace(0, np.nan) * 100
    ).round(1)

    agrupado["es_rentable"] = agrupado["margen"] > 0
    agrupado["producto"] = (
        agrupado["categoria"] + " › " + agrupado["modelo"] + " (" + agrupado["variante"] + ")"
    )

    return agrupado.sort_values("margen", ascending=False).reset_index(drop=True)


def detectar_productos_margen_negativo(df: pd.DataFrame) -> pd.DataFrame:
    """
    Filtra y devuelve sólo los productos con margen negativo.
    Pensado para generar alertas y recomendaciones de ajuste de precio.
    """
    por_producto = calcular_margen_por_producto(df)
    return por_producto[~por_producto["es_rentable"]].copy()


def top_n_productos(df: pd.DataFrame, n: int = 5, por: str = "margen") -> pd.DataFrame:
    """
    Devuelve los N productos más rentables (o con mayor facturación).

    Args:
        n:   cantidad de productos a devolver
        por: columna de ordenamiento: "margen", "facturacion", "unidades_vendidas"
    """
    por_producto = calcular_margen_por_producto(df)
    return por_producto.nlargest(n, por)[
        ["producto", "unidades_vendidas", "facturacion", "costo_total", "margen", "margen_pct"]
    ].reset_index(drop=True)


# ---------------------------------------------------------------------------
# Evolución temporal
# ---------------------------------------------------------------------------

def calcular_evolucion_mensual(df: pd.DataFrame) -> pd.DataFrame:
    """
    Agrupa por año y mes, calcula facturación, costos, margen y pedidos únicos.
    Útil para el gráfico de línea temporal del dashboard.
    """
    agrupado = df.groupby(["anio", "mes"]).agg(
        pedidos=("pedido_id", "nunique"),
        facturacion=("subtotal", "sum"),
        costo_total=("costo_total", "sum"),
        margen=("margen", "sum"),
        unidades=("cantidad", "sum"),
    ).reset_index()

    agrupado["margen_pct"] = (
        agrupado["margen"] / agrupado["facturacion"].replace(0, np.nan) * 100
    ).round(1)

    agrupado["ticket_promedio"] = (
        agrupado["facturacion"] / agrupado["pedidos"].replace(0, np.nan)
    ).round(2)

    agrupado["periodo"] = agrupado["anio"].astype(str) + "-" + agrupado["mes"].astype(str).str.zfill(2)

    return agrupado.sort_values(["anio", "mes"]).reset_index(drop=True)


# ---------------------------------------------------------------------------
# Análisis de clientes
# ---------------------------------------------------------------------------

def analisis_pareto_clientes(df: pd.DataFrame) -> pd.DataFrame:
    """
    Ranking de clientes con análisis de Pareto (80/20).

    Agrega columna 'acumulado_pct' para identificar qué porcentaje
    de clientes genera el 80% de los ingresos.
    """
    clientes = df.groupby("cliente").agg(
        pedidos=("pedido_id", "nunique"),
        facturacion=("subtotal", "sum"),
        ticket_promedio=("subtotal", "mean"),
        unidades=("cantidad", "sum"),
    ).reset_index()

    clientes = clientes.sort_values("facturacion", ascending=False).reset_index(drop=True)
    total_facturacion = clientes["facturacion"].sum()

    clientes["facturacion_pct"] = (clientes["facturacion"] / total_facturacion * 100).round(1)
    clientes["acumulado_pct"] = clientes["facturacion_pct"].cumsum().round(1)
    clientes["es_top_80"] = clientes["acumulado_pct"] <= 80

    return clientes


def clientes_recurrentes(df: pd.DataFrame, min_pedidos: int = 2) -> pd.DataFrame:
    """
    Filtra clientes con más de `min_pedidos` pedidos.
    Útil para identificar la base fiel del negocio.
    """
    pareto = analisis_pareto_clientes(df)
    return pareto[pareto["pedidos"] >= min_pedidos].copy()


# ---------------------------------------------------------------------------
# --- Comparación de costos de filamento (Mercado vs Proveedor) ---
# ---------------------------------------------------------------------------

