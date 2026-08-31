"""
serpapi.py — Integración con SerpApi (Google Shopping)

Objetivo: obtener precios de referencia de mercado para insumos de impresión 3D
(filamentos PLA / PLA Silk) y usarlos como costo alternativo en el análisis.

Se consultan los resultados de Google Shopping en Argentina para evadir
bloqueos de APIs cerradas y obtener un panorama del mercado general
(Mercado Libre, PrintaLot, etc.).

IMPORTANTE — Limitación documentada:
    Los precios obtenidos son referencias de mercado,
    NO costos contables reales. Pueden variar según:
    - Proveedor y marca
    - Promociones y descuentos activos
    - Costo de envío no incluido
    - Cantidad comprada (precio por mayor)
"""

import os
import requests
import statistics
import logging
from typing import Optional

logging.basicConfig(level=logging.INFO, format="%(levelname)s — %(message)s")
logger = logging.getLogger(__name__)

# Términos de búsqueda por tipo de filamento
SEARCH_TERMS = {
    "PLA":      "filamento PLA 1kg impresion 3d Argentina",
    "PLA_SILK": "filamento PLA Silk 1kg impresion 3d Argentina",
}

def buscar_precios_filamento(tipo: str) -> list[float]:
    """
    Consulta SerpApi (Google Shopping) y devuelve una lista de precios
    (en ARS) válidos para el tipo de filamento dado.
    
    Args:
        tipo: "PLA" o "PLA_SILK"

    Returns:
        Lista de precios encontrados y filtrados. Vacía si hay error o no hay API Key.
    """
    api_key = os.getenv("SERPAPI_KEY")
    if not api_key:
        logger.warning("Falta SERPAPI_KEY en el .env. Se usará el Fallback manual.")
        return []

    termino = SEARCH_TERMS.get(tipo.upper().replace(" ", "_"), SEARCH_TERMS["PLA"])
    
    params = {
        "engine": "google_shopping",
        "q": termino,
        "google_domain": "google.com.ar",
        "gl": "ar",
        "hl": "es",
        "api_key": api_key
    }

    try:
        response = requests.get("https://serpapi.com/search.json", params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
    except Exception as e:
        logger.warning(f"Error consultando SerpApi para {tipo}: {e}")
        return []

    resultados = data.get("shopping_results", [])
    
    # Extraer los que tienen precio parseado
    con_precio = [r for r in resultados if "extracted_price" in r]
    
    # Filtro básico de calidad por título (excluir falsos positivos)
    # Palabras a evitar comunes a ambos
    bad_words = ["petg", "abs", "tpu", "resina", "500g", "250g", "pack", "combo", "x2", "x3", "x 2", "x 3", "x 10"]
    
    precios_validos = []
    
    for r in con_precio:
        title = r.get("title", "").lower()
        price = r.get("extracted_price", 0)
        
        # Filtro de palabras excluidas
        if any(bw in title for bw in bad_words):
            continue
            
        # Filtro específico para no cruzar PLA con Silk
        is_silk = "silk" in title
        if tipo.upper().replace(" ", "_") == "PLA" and is_silk:
            continue
        if tipo.upper().replace(" ", "_") == "PLA_SILK" and not is_silk:
            continue
            
        # Filtro de rango de precios razonable para 1kg en ARS (evita packs no detectados o miniaturas)
        if 10000 <= price <= 45000:
            precios_validos.append(price)

    return precios_validos

def get_precio_referencia_kg(tipo: str) -> Optional[float]:
    """
    Calcula la mediana de los precios encontrados en SerpApi.
    Si la API falla o no hay clave, retorna el Fallback manual del .env.
    """
    precios = buscar_precios_filamento(tipo)

    if precios:
        return statistics.median(precios)

    # Fallback si no hay resultados o falla la API
    logger.warning(f"No se obtuvieron precios de SerpApi para {tipo}. Usando Fallback.")
    
    tipo_key = tipo.upper().replace(" ", "_")
    if tipo_key == "PLA_SILK":
        fallback_val = os.getenv("ML_PRECIO_SILK_KG")
    else:
        fallback_val = os.getenv("ML_PRECIO_PLA_KG")

    try:
        return float(fallback_val) if fallback_val else None
    except ValueError:
        return None

def get_precio_referencia_por_gramo(tipo: str) -> Optional[float]:
    precio_kg = get_precio_referencia_kg(tipo)
    if precio_kg is not None:
        return precio_kg / 1000
    return None

def get_resumen_precios_serpapi() -> dict:
    """
    Devuelve un dict con los precios de referencia actuales y la fuente real.
    Útil para el reporte final.
    """
    precios_pla = buscar_precios_filamento("PLA")
    precios_silk = buscar_precios_filamento("PLA_SILK")

    if precios_pla:
        precio_pla = statistics.median(precios_pla)
        fuente_pla = "SerpApi / Google Shopping"
        qty_pla = len(precios_pla)
    else:
        precio_pla = float(os.getenv("ML_PRECIO_PLA_KG", 0))
        fuente_pla = "Fallback manual"
        qty_pla = 0

    if precios_silk:
        precio_silk = statistics.median(precios_silk)
        fuente_silk = "SerpApi / Google Shopping"
        qty_silk = len(precios_silk)
    else:
        precio_silk = float(os.getenv("ML_PRECIO_SILK_KG", 0))
        fuente_silk = "Fallback manual"
        qty_silk = 0

    return {
        "PLA (ARS/kg)": precio_pla,
        "PLA Silk (ARS/kg)": precio_silk,
        "PLA (ARS/g)": precio_pla / 1000 if precio_pla else 0,
        "PLA Silk (ARS/g)": precio_silk / 1000 if precio_silk else 0,
        "fuente_PLA": fuente_pla,
        "fuente_PLA_Silk": fuente_silk,
        "metodo": "Mediana de publicaciones de Google Shopping",
        "cantidad_publicaciones_PLA": qty_pla,
        "cantidad_publicaciones_Silk": qty_silk,
        "limitacion": "Precio de referencia. No incluye envío ni descuentos por volumen."
    }

def enriquecer_con_precios_serpapi(df):
    """
    Agrega columnas de costo de material alternativo usando precios de SerpApi.

    Columnas agregadas al DataFrame:
        - serpapi_precio_pla_por_gramo:    precio de referencia para PLA
        - serpapi_precio_silk_por_gramo:   precio de referencia para PLA Silk
        - costo_material_mercado:          costo de material según precio de mercado
        - margen_con_mercado:              margen recalculado
        - margen_pct_con_mercado:          margen % recalculado
    """
    df = df.copy()

    # Obtener precios una sola vez
    precio_pla_gramo  = get_precio_referencia_por_gramo("PLA")
    precio_silk_gramo = get_precio_referencia_por_gramo("PLA_SILK")

    df["serpapi_precio_pla_por_gramo"]  = precio_pla_gramo
    df["serpapi_precio_silk_por_gramo"] = precio_silk_gramo

    def costo_material_mercado(row):
        tipo = str(row.get("tipo_filamento", "")).upper().replace(" ", "_")
        gramos = row.get("gramos_necesarios", 0)

        if tipo == "PLA_SILK" and precio_silk_gramo:
            return gramos * precio_silk_gramo
        elif precio_pla_gramo:
            return gramos * precio_pla_gramo
        return None

    df["costo_material_mercado"] = df.apply(costo_material_mercado, axis=1)

    # Recalcular márgenes
    # Si tenemos costo_total_produccion (que incluía insumo + mano obra) 
    # y el costo original de filamento (costo_filamento), podemos sustituirlo.
    # O simplemente calculamos el nuevo costo total
    def recalcular_margen(row):
        costo_mercado = row.get("costo_material_mercado")
        if pd.isna(costo_mercado):
            return None
            
        costo_fijo = row.get("costo_insumo_base", 0)
        # Si mano de obra no está en df, tomamos costo_total_produccion - costo_filamento
        costo_fil_original = row.get("costo_filamento", 0)
        costo_total_original = row.get("costo_total_produccion", 0)
        
        # El resto de los costos (horas + insumos)
        otros_costos = costo_total_original - costo_fil_original
        
        nuevo_costo_total = otros_costos + costo_mercado
        subtotal = row.get("subtotal", 0)
        
        return subtotal - nuevo_costo_total

    import pandas as pd
    if "costo_total_produccion" in df.columns and "costo_filamento" in df.columns:
        df["margen_con_mercado"] = df.apply(recalcular_margen, axis=1)
        
        def pct_margen(row):
            m = row.get("margen_con_mercado")
            s = row.get("subtotal", 0)
            if pd.isna(m) or s == 0:
                return None
            return (m / s) * 100
            
        df["margen_pct_con_mercado"] = df.apply(pct_margen, axis=1)
        
    return df
