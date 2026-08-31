"""
generate_report.py — Pipeline completo de analytics automatizado.

Ejecuta todo el proceso de punta a punta:
    1. Conectar a MySQL
    2. Extraer datos con queries SQL
    3. Calcular KPIs con Pandas
    4. Obtener precios de referencia de Google Shopping (SerpApi)
    5. Generar reporte Excel (.xlsx) con formato profesional
    6. Guardar CSV actualizado para Tableau

Uso:
    python automation/generate_report.py

Programar en Windows Task Scheduler:
    Acción: python C:\\ruta\\al\\proyecto\\analytics\\automation\\generate_report.py
    Disparador: diario / semanal según necesidad

Programar con cron (Linux/Mac):
    0 8 * * 1  python /ruta/al/proyecto/analytics/automation/generate_report.py
"""

import os
import sys
import logging
from datetime import datetime
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from openpyxl import Workbook
from openpyxl.styles import (
    PatternFill, Font, Alignment, Border, Side, numbers
)
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.utils.dataframe import dataframe_to_rows
from openpyxl.formatting.rule import ColorScaleRule, CellIsRule

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------

# Paths relativos a este script
SCRIPT_DIR  = Path(__file__).parent
PROJECT_DIR = SCRIPT_DIR.parent
sys.path.insert(0, str(PROJECT_DIR))

load_dotenv(PROJECT_DIR / ".env")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

from src.database.queries import (
    get_pedidos_completos,
    get_ventas_por_mes,
    get_top_productos_por_facturacion,
    get_clientes_por_volumen,
    get_margen_por_categoria,
)
from src.analytics.metrics import (
    calcular_costos,
    calcular_kpis_globales,
    calcular_margen_por_producto,
    calcular_evolucion_mensual,
    analisis_pareto_clientes,
    detectar_productos_margen_negativo,
)
from src.integrations.serpapi import (
    enriquecer_con_precios_serpapi,
    get_resumen_precios_serpapi,
)


# ---------------------------------------------------------------------------
# Colores del tema
# ---------------------------------------------------------------------------
COLOR_HEADER   = "1A1A2E"  # azul oscuro
COLOR_SUBHEAD  = "16213E"
COLOR_ACCENT   = "0F3460"
COLOR_POSITIVE = "D4EDDA"  # verde claro
COLOR_NEGATIVE = "F8D7DA"  # rojo claro
COLOR_NEUTRAL  = "E9ECEF"
FONT_HEADER    = Font(color="FFFFFF", bold=True, name="Calibri", size=11)
FONT_TITLE     = Font(color="1A1A2E", bold=True, name="Calibri", size=14)
FONT_NORMAL    = Font(name="Calibri", size=10)


# ---------------------------------------------------------------------------
# Helpers de formato
# ---------------------------------------------------------------------------

def _header_fill(color: str) -> PatternFill:
    return PatternFill("solid", fgColor=color)


def _thin_border() -> Border:
    thin = Side(style="thin", color="CCCCCC")
    return Border(left=thin, right=thin, top=thin, bottom=thin)


def _format_header_row(ws, row_idx: int, n_cols: int, color: str = COLOR_HEADER):
    for col in range(1, n_cols + 1):
        cell = ws.cell(row=row_idx, column=col)
        cell.fill   = _header_fill(color)
        cell.font   = FONT_HEADER
        cell.border = _thin_border()
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)


def _write_df_to_ws(ws, df: pd.DataFrame, start_row: int = 1, header_color: str = COLOR_HEADER):
    """Escribe un DataFrame en una hoja, aplicando formato al encabezado."""
    rows = list(dataframe_to_rows(df, index=False, header=True))
    for r_idx, row in enumerate(rows, start=start_row):
        for c_idx, value in enumerate(row, 1):
            cell = ws.cell(row=r_idx, column=c_idx, value=value)
            cell.font   = FONT_NORMAL
            cell.border = _thin_border()
            if r_idx == start_row:
                cell.fill      = _header_fill(header_color)
                cell.font      = FONT_HEADER
                cell.alignment = Alignment(horizontal="center")
            elif r_idx % 2 == 0:
                cell.fill = _header_fill("F8F9FA")

    # Ajustar ancho de columnas automáticamente
    for col_cells in ws.iter_cols(min_row=start_row, max_row=ws.max_row):
        max_len = max((len(str(c.value or "")) for c in col_cells), default=8)
        ws.column_dimensions[col_cells[0].column_letter].width = min(max_len + 4, 40)


# ---------------------------------------------------------------------------
# Conexión a MySQL (con fallback a sample_data.csv)
# ---------------------------------------------------------------------------

def get_engine():
    host     = os.getenv("DB_HOST", "localhost")
    port     = os.getenv("DB_PORT", "3306")
    db       = os.getenv("DB_NAME", "printeando3d_BBDD")
    user     = os.getenv("DB_USER", "root")
    password = os.getenv("DB_PASSWORD", "")
    return create_engine(f"mysql+pymysql://{user}:{password}@{host}:{port}/{db}")


def cargar_datos(use_sample: bool = False) -> pd.DataFrame:
    """
    Carga el DataFrame principal desde MySQL o desde sample_data.csv.
    Si MySQL no está disponible, usa el CSV automáticamente.
    """
    if use_sample:
        logger.info("Cargando datos desde sample_data.csv...")
        csv_path = PROJECT_DIR / "data" / "sample_data.csv"
        return pd.read_csv(csv_path, parse_dates=["fecha"])

    try:
        engine = get_engine()
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))  # test de conexión
        logger.info("Conectado a MySQL. Ejecutando queries...")
        df = pd.read_sql(get_pedidos_completos(), engine)
        logger.info(f"  → {len(df)} registros cargados.")
        return df

    except Exception as e:
        logger.warning(f"MySQL no disponible ({e}). Usando sample_data.csv como fallback.")
        csv_path = PROJECT_DIR / "data" / "sample_data.csv"
        return pd.read_csv(csv_path, parse_dates=["fecha"])


# ---------------------------------------------------------------------------
# Generación del Excel
# ---------------------------------------------------------------------------

def generar_hoja_resumen(wb: Workbook, kpis: dict, precios_mercado: dict):
    ws = wb.active
    ws.title = "📊 Resumen"
    ws.sheet_view.showGridLines = False

    # Título
    ws.merge_cells("A1:D1")
    titulo = ws["A1"]
    titulo.value     = "Printeando3D — Reporte de Rentabilidad"
    titulo.font      = FONT_TITLE
    titulo.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[1].height = 30

    ws.merge_cells("A2:D2")
    fecha_celda = ws["A2"]
    fecha_celda.value     = f"Generado: {datetime.now().strftime('%d/%m/%Y %H:%M')}"
    fecha_celda.font      = Font(color="666666", italic=True, name="Calibri", size=9)
    fecha_celda.alignment = Alignment(horizontal="center")

    # KPIs en tarjetas 2×N
    ws["A4"].value = "KPI"
    ws["B4"].value = "Valor"
    _format_header_row(ws, 4, 2)

    for i, (kpi, valor) in enumerate(kpis.items(), start=5):
        row_color = "F1F3F5" if i % 2 == 0 else "FFFFFF"
        ws.cell(row=i, column=1, value=kpi).font  = FONT_NORMAL
        ws.cell(row=i, column=2, value=valor).font = Font(bold=True, name="Calibri", size=10)
        ws.cell(row=i, column=1).fill = _header_fill(row_color)
        ws.cell(row=i, column=2).fill = _header_fill(row_color)

    # Separador y precios Google Shopping
    sep_row = 5 + len(kpis) + 1
    ws.cell(row=sep_row, column=1, value="Precios de referencia Google Shopping (SerpApi)").font = Font(bold=True, name="Calibri", size=14)
    ws.cell(row=sep_row, column=2, value="(mediana de búsqueda pública)").font = Font(italic=True, color="888888", size=9, name="Calibri")

    for j, (k, v) in enumerate(precios_mercado.items(), start=sep_row + 1):
        ws.cell(row=j, column=1, value=k).font = FONT_NORMAL
        ws.cell(row=j, column=2, value=str(v) if v else "No disponible").font = FONT_NORMAL

    ws.column_dimensions["A"].width = 32
    ws.column_dimensions["B"].width = 22


def generar_hoja_productos(wb: Workbook, df_productos: pd.DataFrame):
    ws = wb.create_sheet("🏆 Productos")
    ws.sheet_view.showGridLines = False

    if df_productos.empty:
        ws["A1"].value = "Sin datos de productos. Verificá que las variantes tengan descripción cargada."
        ws["A1"].font  = Font(italic=True, color="888888", name="Calibri")
        return

    cols_display = ["producto", "categoria", "unidades_vendidas",
                    "facturacion", "costo_total", "margen", "margen_pct", "es_rentable"]
    # Sólo incluir columnas que existen en el DataFrame
    cols_display = [c for c in cols_display if c in df_productos.columns]
    df_display = df_productos[cols_display].copy()

    col_labels = {
        "producto": "Producto", "categoria": "Categoría",
        "unidades_vendidas": "Unidades", "facturacion": "Facturación",
        "costo_total": "Costo Total", "margen": "Margen",
        "margen_pct": "Margen %", "es_rentable": "¿Rentable?"
    }
    df_display.columns = [col_labels.get(c, c) for c in cols_display]

    _write_df_to_ws(ws, df_display, start_row=1)

    max_row = len(df_display) + 1

    # Solo agregar formato condicional si hay al menos 1 fila de datos
    if max_row >= 2:
        margen_col = "G"
        ws.conditional_formatting.add(
            f"{margen_col}2:{margen_col}{max_row}",
            ColorScaleRule(
                start_type="min", start_color="F8D7DA",
                mid_type="num",   mid_value=0, mid_color="FFF3CD",
                end_type="max",   end_color="D4EDDA",
            )
        )
        ws.conditional_formatting.add(
            f"F2:F{max_row}",
            CellIsRule(operator="lessThan", formula=["0"],
                       fill=_header_fill(COLOR_NEGATIVE))
        )


def generar_hoja_clientes(wb: Workbook, df_clientes: pd.DataFrame):
    ws = wb.create_sheet("👥 Clientes")
    ws.sheet_view.showGridLines = False

    cols = ["cliente", "pedidos", "facturacion", "ticket_promedio",
            "facturacion_pct", "acumulado_pct", "es_top_80"]
    df_display = df_clientes[cols].copy()
    df_display.columns = ["Cliente", "Pedidos", "Facturación",
                          "Ticket Promedio", "% Facturación", "% Acumulado", "Top 80%"]
    _write_df_to_ws(ws, df_display, start_row=1)


def generar_hoja_evolucion(wb: Workbook, df_evolucion: pd.DataFrame):
    ws = wb.create_sheet("📈 Evolución")
    ws.sheet_view.showGridLines = False

    cols = ["periodo", "pedidos", "facturacion", "costo_total", "margen", "margen_pct", "ticket_promedio"]
    df_display = df_evolucion[cols].copy()
    df_display.columns = ["Período", "Pedidos", "Facturación", "Costo Total",
                          "Margen", "Margen %", "Ticket Promedio"]
    _write_df_to_ws(ws, df_display, start_row=1)

    # Gráfico de líneas: facturación y margen por período
    n_rows = len(df_display) + 1

    chart = LineChart()
    chart.title  = "Facturación vs. Margen por Período"
    chart.style  = 10
    chart.height = 12
    chart.width  = 22
    chart.y_axis.title = "ARS"
    chart.x_axis.title = "Período"

    data_facturacion = Reference(ws, min_col=3, max_col=3, min_row=1, max_row=n_rows)
    data_margen      = Reference(ws, min_col=5, max_col=5, min_row=1, max_row=n_rows)
    periodos         = Reference(ws, min_col=1, max_col=1, min_row=2, max_row=n_rows)

    chart.add_data(data_facturacion, titles_from_data=True)
    chart.add_data(data_margen, titles_from_data=True)
    chart.set_categories(periodos)
    chart.series[0].graphicalProperties.line.solidFill = "0F3460"
    chart.series[1].graphicalProperties.line.solidFill = "28A745"

    ws.add_chart(chart, f"I2")


def generar_hoja_alertas(wb: Workbook, df_negativos: pd.DataFrame):
    """Hoja adicional con productos de margen negativo como alertas de acción."""
    ws = wb.create_sheet("⚠️ Alertas")
    ws.sheet_view.showGridLines = False

    ws["A1"].value = "⚠️ Productos con margen negativo — requieren revisión de precio"
    ws["A1"].font  = Font(bold=True, color="C0392B", name="Calibri", size=12)
    ws["A2"].value = "Estos productos se están vendiendo por debajo de su costo de producción."
    ws["A2"].font  = Font(italic=True, color="666666", name="Calibri", size=9)

    if df_negativos.empty:
        ws["A4"].value = "✅ No hay productos con margen negativo. ¡Buen trabajo!"
        ws["A4"].font  = Font(color="28A745", bold=True, name="Calibri")
        return

    cols = ["producto", "unidades_vendidas", "facturacion", "costo_total", "margen", "margen_pct"]
    df_display = df_negativos[cols].copy()
    df_display.columns = ["Producto", "Unidades", "Facturación", "Costo Total", "Margen", "Margen %"]
    _write_df_to_ws(ws, df_display, start_row=4, header_color="C0392B")


# ---------------------------------------------------------------------------
# Pipeline principal
# ---------------------------------------------------------------------------

def main(use_sample: bool = False):
    logger.info("=" * 55)
    logger.info("  Printeando3D Analytics — Generando reporte...")
    logger.info("=" * 55)

    # 1. Cargar datos
    df_raw = cargar_datos(use_sample=use_sample)

    # 2. Calcular costos y mérgenes
    logger.info("Calculando costos y márgenes...")
    df = calcular_costos(df_raw)

    # 2. Obtener precios de mercado (SerpApi) y enriquecer
    logger.info("Enriqueciendo con precios de mercado (SerpApi)...")
    df = enriquecer_con_precios_serpapi(df)
    precios_mercado = get_resumen_precios_serpapi()

    # 4. Calcular KPIs y agregados
    logger.info("Calculando KPIs...")
    kpis          = calcular_kpis_globales(df)
    df_productos  = calcular_margen_por_producto(df)
    df_evolucion  = calcular_evolucion_mensual(df)
    df_clientes   = analisis_pareto_clientes(df)
    df_negativos  = detectar_productos_margen_negativo(df)

    # Loguear resumen en consola
    logger.info("--- KPIs Globales ---")
    for k, v in kpis.items():
        logger.info(f"  {k}: {v}")

    if not df_negativos.empty:
        logger.warning(f"  ⚠️  {len(df_negativos)} producto(s) con margen negativo detectados.")

    # 5. Generar Excel
    logger.info("Generando Excel...")
    wb = Workbook()

    generar_hoja_resumen(wb, kpis, precios_mercado)
    generar_hoja_productos(wb, df_productos)
    generar_hoja_clientes(wb, df_clientes)
    generar_hoja_evolucion(wb, df_evolucion)
    generar_hoja_alertas(wb, df_negativos)

    # 6. Guardar Excel
    reports_dir = PROJECT_DIR / "reports"
    reports_dir.mkdir(exist_ok=True)
    timestamp   = datetime.now().strftime("%Y-%m")
    excel_path  = reports_dir / f"reporte_rentabilidad_{timestamp}.xlsx"
    wb.save(excel_path)
    logger.info(f"Excel guardado: {excel_path}")

    # 7. Guardar CSV actualizado para Tableau
    csv_path = PROJECT_DIR / "data" / f"data_tableau_{timestamp}.csv"
    df.to_csv(csv_path, index=False)
    logger.info(f"CSV para Tableau guardado: {csv_path}")

    logger.info("=" * 55)
    logger.info("  ✅ Reporte generado exitosamente.")
    logger.info("=" * 55)


if __name__ == "__main__":
    # Pasar --sample para usar datos de ejemplo sin MySQL
    use_sample = "--sample" in sys.argv
    main(use_sample=use_sample)
