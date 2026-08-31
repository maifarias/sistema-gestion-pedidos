# 📊 Printeando3D — Análisis de Rentabilidad

**Objetivo:** Transformar los datos operativos del sistema de gestión de pedidos en información accionable para el negocio.

**Stack:** Python · Pandas · SQL · SerpApi (Google Shopping) · Matplotlib

---

## Preguntas de negocio que vamos a responder

1. **¿Cuál es el margen estimado de cada producto según la estructura de costos actual**, descontando material, impresión, diseño e insumos?
2. **¿Hay productos que se venden con margen negativo?** (precio de venta < costo de producción)
3. **¿El 80% de los ingresos viene de pocos clientes?** (análisis de Pareto)
4. **¿Cómo evolucionaron ventas y margen mes a mes?**
5. **¿El costo de material que usamos es competitivo vs. el precio de mercado?** (Google Shopping vía SerpApi)

> 💡 Estas preguntas surgen de datos reales del emprendimiento. El objetivo no es *mostrar gráficos*, sino *tomar decisiones de negocio*.

## 1. Configuración y dependencias


```python
import sys
import os
from pathlib import Path

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import seaborn as sns
from dotenv import load_dotenv
from sqlalchemy import create_engine

# Agregar el directorio raíz de analytics al path
ANALYTICS_DIR = Path(".").resolve().parent
sys.path.insert(0, str(ANALYTICS_DIR))

load_dotenv(ANALYTICS_DIR / ".env")

from src.database.queries import (
    get_pedidos_completos, get_ventas_por_mes,
    get_top_productos_por_facturacion, get_clientes_por_volumen,
    get_margen_por_categoria
)
from src.analytics.metrics import (
    calcular_costos, calcular_kpis_globales, calcular_margen_por_producto,
    calcular_evolucion_mensual, analisis_pareto_clientes,
    detectar_productos_margen_negativo, clientes_recurrentes
)
from src.integrations.serpapi import (
    enriquecer_con_precios_serpapi, get_resumen_precios_serpapi
)

# Estilo de gráficos
sns.set_theme(style="whitegrid", palette="Blues_d")
plt.rcParams.update({"figure.figsize": (12, 5), "font.family": "sans-serif"})

ARS_FMT = lambda x, _: f"${x:,.0f}"

print("✅ Dependencias cargadas.")
```

    ✅ Dependencias cargadas.
    

## 2. Extracción de datos desde MySQL

Conectamos a la base de datos del Sistema de Gestión de Pedidos y ejecutamos la query principal.
Esta query hace JOIN de 6 tablas y trae todos los campos necesarios para recalcular los costos.

> Si MySQL no está disponible, el sistema usa automáticamente `data/sample_data.csv`.


```python
USE_SAMPLE = False  # Cambiar a True para usar sample_data.csv sin MySQL

def cargar_datos(use_sample=False):
    if use_sample:
        print("📁 Usando sample_data.csv...")
        return pd.read_csv(ANALYTICS_DIR / "data" / "sample_data.csv", parse_dates=["fecha"])
    try:
        engine = create_engine(
            f"mysql+pymysql://{os.getenv('DB_USER')}:{os.getenv('DB_PASSWORD')}"
            f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
        )
        print("🔌 Conectado a MySQL. Ejecutando query principal...")
        df = pd.read_sql(get_pedidos_completos(), engine)
        print(f"✅ {len(df)} registros cargados.")
        return df
    except Exception as e:
        print(f"⚠️  MySQL no disponible: {e}\n📁 Usando sample_data.csv como fallback.")
        return pd.read_csv(ANALYTICS_DIR / "data" / "sample_data.csv", parse_dates=["fecha"])

df_raw = cargar_datos(use_sample=USE_SAMPLE)

```

    🔌 Conectado a MySQL. Ejecutando query principal...
    ✅ 604 registros cargados.
    


```python
# 🔒 Anonimización de clientes para el portfolio
# Los clientes corporativos (mayoristas) se mantienen, los minoristas se ocultan.
clientes_mayoristas = [
    'Empresa ABC S.A.', 'Souvenirs SRL', 'Municipalidad Centro',
    'Colegio San Martin', 'Sindicato de Empleados', 'Eventos y Fiestas'
]

import random
random.seed(42)

nombres = ['Ana', 'Bruno', 'Carlos', 'Diana', 'Elena', 'Fernando', 'Gabriela', 'Hugo', 'Ines', 'Javier', 'Karina', 'Luis', 'Marta', 'Nicolas', 'Olivia', 'Pablo', 'Quintin', 'Romina', 'Sergio', 'Teresa', 'Ulises', 'Victoria', 'Walter', 'Ximena', 'Yamil', 'Zoe', 'Alejandro', 'Beatriz', 'Cristian', 'Daniela', 'Esteban', 'Florencia', 'Gonzalo', 'Hernan', 'Ignacio', 'Juliana', 'Kevin', 'Lucia', 'Mariano', 'Natalia', 'Oscar', 'Paula', 'Rodrigo', 'Silvia', 'Tomas', 'Ursula', 'Valeria', 'Guillermo', 'Yamila', 'Ezequiel']
apellidos = ['Gomez', 'Rodriguez', 'Fernandez', 'Gonzalez', 'Lopez', 'Martinez', 'Perez', 'Garcia', 'Sanchez', 'Romero', 'Sosa', 'Alvarez', 'Torres', 'Ruiz', 'Ramirez', 'Flores', 'Benitez', 'Acosta', 'Medina', 'Herrera', 'Aguilar', 'Rojas', 'Molina', 'Castro', 'Ortiz', 'Silva', 'Nuñez', 'Luna', 'Juarez', 'Cabrera', 'Rios', 'Morales', 'Godoy', 'Moreno', 'Ferreyra', 'Dominguez', 'Carrizo', 'Peralta', 'Castillo', 'Ledesma', 'Quiroga', 'Vega', 'Vera', 'Muñoz', 'Ojeda', 'Ponce', 'Villalba', 'Cardozo', 'Navarro', 'Coronel']

nombres_unicos = set()
while len(nombres_unicos) < 400:
    nombres_unicos.add(f"{random.choice(nombres)} {random.choice(apellidos)}")
nombres_unicos = list(nombres_unicos)

clientes_unicos = df_raw['cliente'].dropna().unique()
mapa_clientes = {}
i = 0
for c in clientes_unicos:
    if c in clientes_mayoristas:
        mapa_clientes[c] = c
    else:
        mapa_clientes[c] = nombres_unicos[i]
        i += 1

df_raw['cliente'] = df_raw['cliente'].map(mapa_clientes)
print("✅ Clientes minoristas anonimizados para proteger privacidad.")

df_raw.head()
```

    ✅ Clientes minoristas anonimizados para proteger privacidad.
    




<div>
<style scoped>
    .dataframe tbody tr th:only-of-type {
        vertical-align: middle;
    }

    .dataframe tbody tr th {
        vertical-align: top;
    }

    .dataframe thead th {
        text-align: right;
    }
</style>
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>pedido_id</th>
      <th>fecha</th>
      <th>anio</th>
      <th>mes</th>
      <th>estado_pedido</th>
      <th>facturacion_pedido</th>
      <th>cliente</th>
      <th>cantidad</th>
      <th>precio_unitario</th>
      <th>descuento</th>
      <th>...</th>
      <th>costo_insumo_base</th>
      <th>tipo_filamento</th>
      <th>color_filamento</th>
      <th>costo_por_kg_real</th>
      <th>conf_costo_hora_impresion</th>
      <th>conf_costo_hora_diseno</th>
      <th>conf_porcentaje_ganancia</th>
      <th>conf_costo_pla_por_gramo</th>
      <th>conf_costo_silk_por_gramo</th>
      <th>conf_costo_mantenimiento</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>444</td>
      <td>2025-12-30</td>
      <td>2025</td>
      <td>12</td>
      <td>ENTREGADO</td>
      <td>2582.0</td>
      <td>Ulises Morales</td>
      <td>1</td>
      <td>2582.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>PLA</td>
      <td>Salmon</td>
      <td>29000.0</td>
      <td>200.0</td>
      <td>1000.0</td>
      <td>3.5</td>
      <td>29000.0</td>
      <td>35600.0</td>
      <td>None</td>
    </tr>
    <tr>
      <th>1</th>
      <td>502</td>
      <td>2025-12-29</td>
      <td>2025</td>
      <td>12</td>
      <td>ENTREGADO</td>
      <td>8188.0</td>
      <td>Oscar Ledesma</td>
      <td>2</td>
      <td>4094.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>PLA</td>
      <td>Blanco</td>
      <td>29000.0</td>
      <td>200.0</td>
      <td>1000.0</td>
      <td>3.5</td>
      <td>29000.0</td>
      <td>35600.0</td>
      <td>None</td>
    </tr>
    <tr>
      <th>2</th>
      <td>476</td>
      <td>2025-12-28</td>
      <td>2025</td>
      <td>12</td>
      <td>ENTREGADO</td>
      <td>2321.0</td>
      <td>Victoria Navarro</td>
      <td>1</td>
      <td>2321.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>200.0</td>
      <td>PLA</td>
      <td>Azul</td>
      <td>29000.0</td>
      <td>200.0</td>
      <td>1000.0</td>
      <td>3.5</td>
      <td>29000.0</td>
      <td>35600.0</td>
      <td>None</td>
    </tr>
    <tr>
      <th>3</th>
      <td>382</td>
      <td>2025-12-27</td>
      <td>2025</td>
      <td>12</td>
      <td>ENTREGADO</td>
      <td>4700.0</td>
      <td>Hugo Perez</td>
      <td>1</td>
      <td>4700.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>PLA Silk</td>
      <td>Dorado</td>
      <td>35600.0</td>
      <td>200.0</td>
      <td>1000.0</td>
      <td>3.5</td>
      <td>29000.0</td>
      <td>35600.0</td>
      <td>None</td>
    </tr>
    <tr>
      <th>4</th>
      <td>383</td>
      <td>2025-12-27</td>
      <td>2025</td>
      <td>12</td>
      <td>ENTREGADO</td>
      <td>7000.0</td>
      <td>Hugo Perez</td>
      <td>1</td>
      <td>7000.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>PLA Silk</td>
      <td>Dorado</td>
      <td>35600.0</td>
      <td>200.0</td>
      <td>1000.0</td>
      <td>3.5</td>
      <td>29000.0</td>
      <td>35600.0</td>
      <td>None</td>
    </tr>
  </tbody>
</table>
<p>5 rows × 28 columns</p>
</div>



## 3. Limpieza y cálculo de costos

Replicamos la fórmula de `CalculadoraDePrecios.java` del sistema de gestión en Pandas.
Esto permite recalcular el costo real de cada ítem **con los parámetros de configuración actuales**.

```
costo_material  = gramos_necesarios × precio_por_gramo(tipo_filamento)
costo_impresion = horas_impresion   × costo_hora_impresion
costo_diseno    = horas_diseno      × costo_hora_diseno
costo_base      = costo_insumo_base (por categoría)
─────────────────────────────────────────────────────
costo_total     = suma de los 4 componentes × cantidad
margen          = subtotal − costo_total
```


```python
df = calcular_costos(df_raw)

# Verificar que no hay valores negativos inesperados en costos
assert (df["costo_total"] >= 0).all(), "⚠️ Hay costos negativos — revisar datos."

print(f"Columnas de costo agregadas: {['costo_material','costo_impresion','costo_diseno','costo_base','costo_total','margen','margen_pct']}")
df[["variante", "subtotal", "costo_total", "margen", "margen_pct", "es_rentable"]].head(10)
```

    Columnas de costo agregadas: ['costo_material', 'costo_impresion', 'costo_diseno', 'costo_base', 'costo_total', 'margen', 'margen_pct']
    




<div>
<style scoped>
    .dataframe tbody tr th:only-of-type {
        vertical-align: middle;
    }

    .dataframe tbody tr th {
        vertical-align: top;
    }

    .dataframe thead th {
        text-align: right;
    }
</style>
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>variante</th>
      <th>subtotal</th>
      <th>costo_total</th>
      <th>margen</th>
      <th>margen_pct</th>
      <th>es_rentable</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>mediano 8cm</td>
      <td>2582.0</td>
      <td>914.0</td>
      <td>1668.0</td>
      <td>64.601084</td>
      <td>True</td>
    </tr>
    <tr>
      <th>1</th>
      <td>estándar 8cm</td>
      <td>8188.0</td>
      <td>3250.0</td>
      <td>4938.0</td>
      <td>60.307767</td>
      <td>True</td>
    </tr>
    <tr>
      <th>2</th>
      <td>estándar 5cm</td>
      <td>2321.0</td>
      <td>996.0</td>
      <td>1325.0</td>
      <td>57.087462</td>
      <td>True</td>
    </tr>
    <tr>
      <th>3</th>
      <td>estándar 14cm</td>
      <td>4700.0</td>
      <td>1498.4</td>
      <td>3201.6</td>
      <td>68.119149</td>
      <td>True</td>
    </tr>
    <tr>
      <th>4</th>
      <td>estándar 14cm</td>
      <td>7000.0</td>
      <td>1498.4</td>
      <td>5501.6</td>
      <td>78.594286</td>
      <td>True</td>
    </tr>
    <tr>
      <th>5</th>
      <td>estándar 5cm</td>
      <td>2384.0</td>
      <td>1374.0</td>
      <td>1010.0</td>
      <td>42.365772</td>
      <td>True</td>
    </tr>
    <tr>
      <th>6</th>
      <td>estándar 10cm</td>
      <td>55800.0</td>
      <td>37300.0</td>
      <td>18500.0</td>
      <td>33.154122</td>
      <td>True</td>
    </tr>
    <tr>
      <th>7</th>
      <td>estándar 14cm</td>
      <td>4500.0</td>
      <td>1498.4</td>
      <td>3001.6</td>
      <td>66.702222</td>
      <td>True</td>
    </tr>
    <tr>
      <th>8</th>
      <td>estándar 15cm</td>
      <td>201600.0</td>
      <td>50160.0</td>
      <td>151440.0</td>
      <td>75.119048</td>
      <td>True</td>
    </tr>
    <tr>
      <th>9</th>
      <td>estándar 14cm</td>
      <td>3500.0</td>
      <td>1498.4</td>
      <td>2001.6</td>
      <td>57.188571</td>
      <td>True</td>
    </tr>
  </tbody>
</table>
</div>



## 4. Integración con SerpApi (Google Shopping)

**Pregunta de negocio:** ¿El precio que pagamos por el filamento a nuestro proveedor es competitivo respecto al mercado?

Para responderla, consultamos precios reales de filamentos en el mercado argentino usando **SerpApi**, un servicio que indexa resultados de Google Shopping. Esto nos permite obtener precios de múltiples tiendas (PrintaLot, I3D, Proyecto Color, Frávega, Mercado Libre, etc.) y calcular una mediana de referencia.

### ¿Por qué SerpApi y no la API oficial de Mercado Libre?

La API oficial de Mercado Libre bloquea el acceso a publicaciones de terceros para aplicaciones sin acuerdo comercial especial (`PolicyAgent → PA_UNAUTHORIZED_RESULT_FROM_POLICIES`). Luego de confirmar que el error no era de configuración sino una restricción de negocio, se optó por SerpApi como alternativa más robusta y sin restricciones.

> ⚠️ **Limitación documentada:** Los precios de Google Shopping son referencias de mercado, no costos contables reales.
> Pueden variar por proveedor, marca, envío y cantidad comprada.
> La fuente y cantidad de publicaciones consultadas se registran en el resumen de precios.



```python
precios_mercado = get_resumen_precios_serpapi()

for k, v in precios_mercado.items():
    print(f"  {k}: {v}")

df = enriquecer_con_precios_serpapi(df)
print("\n✅ DataFrame enriquecido con precios de mercado (SerpApi).")
```

      PLA (ARS/kg): 18990.0
      PLA Silk (ARS/kg): 23190.0
      PLA (ARS/g): 18.99
      PLA Silk (ARS/g): 23.19
      fuente_PLA: SerpApi / Google Shopping
      fuente_PLA_Silk: SerpApi / Google Shopping
      metodo: Mediana de publicaciones de Google Shopping
      cantidad_publicaciones_PLA: 39
      cantidad_publicaciones_Silk: 37
      limitacion: Precio de referencia. No incluye envío ni descuentos por volumen.
    

    
    ✅ DataFrame enriquecido con precios de mercado (SerpApi).
    

## 5. KPIs Globales del Negocio

**Pregunta:** ¿Cuál es el estado general de rentabilidad del emprendimiento?


```python
kpis = calcular_kpis_globales(df)

# Mostrar como tabla visual
df_kpis = pd.DataFrame(list(kpis.items()), columns=["KPI", "Valor"])
df_kpis.style.set_properties(**{"text-align": "left"}).hide(axis="index")
```




<style type="text/css">
#T_3476f_row0_col0, #T_3476f_row0_col1, #T_3476f_row1_col0, #T_3476f_row1_col1, #T_3476f_row2_col0, #T_3476f_row2_col1, #T_3476f_row3_col0, #T_3476f_row3_col1, #T_3476f_row4_col0, #T_3476f_row4_col1, #T_3476f_row5_col0, #T_3476f_row5_col1, #T_3476f_row6_col0, #T_3476f_row6_col1, #T_3476f_row7_col0, #T_3476f_row7_col1, #T_3476f_row8_col0, #T_3476f_row8_col1 {
  text-align: left;
}
</style>
<table id="T_3476f">
  <thead>
    <tr>
      <th id="T_3476f_level0_col0" class="col_heading level0 col0" >KPI</th>
      <th id="T_3476f_level0_col1" class="col_heading level0 col1" >Valor</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td id="T_3476f_row0_col0" class="data row0 col0" >Facturación total (ARS)</td>
      <td id="T_3476f_row0_col1" class="data row0 col1" >9734892.940000</td>
    </tr>
    <tr>
      <td id="T_3476f_row1_col0" class="data row1 col0" >Costo total (ARS)</td>
      <td id="T_3476f_row1_col1" class="data row1 col1" >3878727.200000</td>
    </tr>
    <tr>
      <td id="T_3476f_row2_col0" class="data row2 col0" >Margen total (ARS)</td>
      <td id="T_3476f_row2_col1" class="data row2 col1" >5856165.740000</td>
    </tr>
    <tr>
      <td id="T_3476f_row3_col0" class="data row3 col0" >Margen (%)</td>
      <td id="T_3476f_row3_col1" class="data row3 col1" >60.200000</td>
    </tr>
    <tr>
      <td id="T_3476f_row4_col0" class="data row4 col0" >Pedidos totales</td>
      <td id="T_3476f_row4_col1" class="data row4 col1" >604.000000</td>
    </tr>
    <tr>
      <td id="T_3476f_row5_col0" class="data row5 col0" >Unidades vendidas</td>
      <td id="T_3476f_row5_col1" class="data row5 col1" >2288.000000</td>
    </tr>
    <tr>
      <td id="T_3476f_row6_col0" class="data row6 col0" >Ticket promedio (ARS)</td>
      <td id="T_3476f_row6_col1" class="data row6 col1" >16117.370000</td>
    </tr>
    <tr>
      <td id="T_3476f_row7_col0" class="data row7 col0" >Clientes únicos</td>
      <td id="T_3476f_row7_col1" class="data row7 col1" >336.000000</td>
    </tr>
    <tr>
      <td id="T_3476f_row8_col0" class="data row8 col0" >Productos distintos</td>
      <td id="T_3476f_row8_col1" class="data row8 col1" >10.000000</td>
    </tr>
  </tbody>
</table>




## 6. Margen por producto

**Pregunta:** ¿Qué producto deja más margen? ¿Hay alguno con margen negativo?


```python
df_productos = calcular_margen_por_producto(df)

fig, axes = plt.subplots(1, 2, figsize=(16, 6))

# Gráfico 1: Margen por producto (barras)
colores = ["#28a745" if m > 0 else "#dc3545" for m in df_productos["margen"]]
axes[0].barh(df_productos["variante"], df_productos["margen"], color=colores)
axes[0].axvline(0, color="black", linewidth=0.8, linestyle="--")
axes[0].set_title("Margen por Variante de Producto", fontweight="bold")
axes[0].set_xlabel("Margen (ARS)")
axes[0].xaxis.set_major_formatter(mticker.FuncFormatter(ARS_FMT))

# Gráfico 2: Margen % por producto
axes[1].barh(df_productos["variante"], df_productos["margen_pct"], color=colores)
axes[1].axvline(0, color="black", linewidth=0.8, linestyle="--")
axes[1].set_title("Margen % por Variante de Producto", fontweight="bold")
axes[1].set_xlabel("Margen (%)")

plt.tight_layout()
plt.savefig(ANALYTICS_DIR / "reports" / "grafico_margen_producto.png", dpi=150, bbox_inches="tight")
plt.show()

df_productos[["producto", "unidades_vendidas", "facturacion", "costo_total", "margen", "margen_pct", "es_rentable"]]
```


    
![png](analisis_rentabilidad_files/analisis_rentabilidad_13_0.png)
    





<div>
<style scoped>
    .dataframe tbody tr th:only-of-type {
        vertical-align: middle;
    }

    .dataframe tbody tr th {
        vertical-align: top;
    }

    .dataframe thead th {
        text-align: right;
    }
</style>
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>producto</th>
      <th>unidades_vendidas</th>
      <th>facturacion</th>
      <th>costo_total</th>
      <th>margen</th>
      <th>margen_pct</th>
      <th>es_rentable</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>Lampara › minimalista (estándar 15cm)</td>
      <td>80</td>
      <td>1747902.00</td>
      <td>494175.0</td>
      <td>1253727.00</td>
      <td>71.7</td>
      <td>True</td>
    </tr>
    <tr>
      <th>1</th>
      <td>Porta Celular › simple (estándar 8cm)</td>
      <td>303</td>
      <td>1600494.00</td>
      <td>539070.0</td>
      <td>1061424.00</td>
      <td>66.3</td>
      <td>True</td>
    </tr>
    <tr>
      <th>2</th>
      <td>Cake Topper › nombre (estándar 14cm)</td>
      <td>228</td>
      <td>1091400.00</td>
      <td>333504.0</td>
      <td>757896.00</td>
      <td>69.4</td>
      <td>True</td>
    </tr>
    <tr>
      <th>3</th>
      <td>Cortante › logo (mediano 8cm)</td>
      <td>265</td>
      <td>829070.00</td>
      <td>332246.0</td>
      <td>496824.00</td>
      <td>59.9</td>
      <td>True</td>
    </tr>
    <tr>
      <th>4</th>
      <td>Cortante › mickey (mediano 8cm)</td>
      <td>227</td>
      <td>702536.00</td>
      <td>257335.2</td>
      <td>445200.80</td>
      <td>63.4</td>
      <td>True</td>
    </tr>
    <tr>
      <th>5</th>
      <td>Llavero › nombre (estándar 5cm)</td>
      <td>336</td>
      <td>759003.00</td>
      <td>342972.0</td>
      <td>416031.00</td>
      <td>54.8</td>
      <td>True</td>
    </tr>
    <tr>
      <th>6</th>
      <td>Llavero › logo (estándar 5cm)</td>
      <td>362</td>
      <td>815200.00</td>
      <td>502336.0</td>
      <td>312864.00</td>
      <td>38.4</td>
      <td>True</td>
    </tr>
    <tr>
      <th>7</th>
      <td>Cartel › aro mi bautismo (grande 30cm)</td>
      <td>37</td>
      <td>347562.00</td>
      <td>171020.0</td>
      <td>176542.00</td>
      <td>50.8</td>
      <td>True</td>
    </tr>
    <tr>
      <th>8</th>
      <td>Cortante › numero (mediano 8cm)</td>
      <td>85</td>
      <td>250572.00</td>
      <td>80264.0</td>
      <td>170308.00</td>
      <td>68.0</td>
      <td>True</td>
    </tr>
    <tr>
      <th>9</th>
      <td>Cartel › happy birthday (grande 30cm)</td>
      <td>34</td>
      <td>302656.00</td>
      <td>152150.0</td>
      <td>150506.00</td>
      <td>49.7</td>
      <td>True</td>
    </tr>
    <tr>
      <th>10</th>
      <td>Cake Topper › happy birthday (estándar 14cm)</td>
      <td>43</td>
      <td>175150.01</td>
      <td>62952.8</td>
      <td>112197.21</td>
      <td>64.1</td>
      <td>True</td>
    </tr>
    <tr>
      <th>11</th>
      <td>Cake Topper › nombre (mediano 10cm)</td>
      <td>142</td>
      <td>258749.93</td>
      <td>151084.8</td>
      <td>107665.13</td>
      <td>41.6</td>
      <td>True</td>
    </tr>
    <tr>
      <th>12</th>
      <td>Cake Topper › nombre (grande 30cm)</td>
      <td>5</td>
      <td>97050.00</td>
      <td>18213.0</td>
      <td>78837.00</td>
      <td>81.2</td>
      <td>True</td>
    </tr>
    <tr>
      <th>13</th>
      <td>Cake Topper › iniciales (estándar 14cm)</td>
      <td>28</td>
      <td>117700.00</td>
      <td>41031.2</td>
      <td>76668.80</td>
      <td>65.1</td>
      <td>True</td>
    </tr>
    <tr>
      <th>14</th>
      <td>Vaso › chop (estándar 15cm)</td>
      <td>27</td>
      <td>224179.00</td>
      <td>164601.0</td>
      <td>59578.00</td>
      <td>26.6</td>
      <td>True</td>
    </tr>
    <tr>
      <th>15</th>
      <td>Cake Topper › nombre (grande 20cm)</td>
      <td>2</td>
      <td>46200.00</td>
      <td>4021.2</td>
      <td>42178.80</td>
      <td>91.3</td>
      <td>True</td>
    </tr>
    <tr>
      <th>16</th>
      <td>Lapicero › los simpsons (estándar 10cm)</td>
      <td>26</td>
      <td>140592.00</td>
      <td>100214.0</td>
      <td>40378.00</td>
      <td>28.7</td>
      <td>True</td>
    </tr>
    <tr>
      <th>17</th>
      <td>Lapicero › simple (estándar 10cm)</td>
      <td>18</td>
      <td>94617.00</td>
      <td>60036.0</td>
      <td>34581.00</td>
      <td>36.5</td>
      <td>True</td>
    </tr>
    <tr>
      <th>18</th>
      <td>Cake Topper › nombre (mediano 12cm)</td>
      <td>12</td>
      <td>39300.00</td>
      <td>15208.8</td>
      <td>24091.20</td>
      <td>61.3</td>
      <td>True</td>
    </tr>
    <tr>
      <th>19</th>
      <td>Lapicero › garrito gato (estándar 10cm)</td>
      <td>13</td>
      <td>67798.00</td>
      <td>45908.0</td>
      <td>21890.00</td>
      <td>32.3</td>
      <td>True</td>
    </tr>
    <tr>
      <th>20</th>
      <td>Aplique › figura (estándar 5cm)</td>
      <td>15</td>
      <td>27162.00</td>
      <td>10384.2</td>
      <td>16777.80</td>
      <td>61.8</td>
      <td>True</td>
    </tr>
  </tbody>
</table>
</div>



## 7. Evolución mensual

**Pregunta:** ¿Cómo evolucionaron la facturación y el margen mes a mes?


```python
df_evolucion = calcular_evolucion_mensual(df)

fig, ax1 = plt.subplots(figsize=(14, 6))

x = range(len(df_evolucion))
ax1.fill_between(x, df_evolucion["facturacion"], alpha=0.3, color="#0F3460", label="Facturación")
ax1.plot(x, df_evolucion["facturacion"], color="#0F3460", linewidth=2, marker="o")
ax1.fill_between(x, df_evolucion["margen"], alpha=0.3, color="#28a745", label="Margen")
ax1.plot(x, df_evolucion["margen"], color="#28a745", linewidth=2, marker="s")

ax1.set_xticks(x)
ax1.set_xticklabels(df_evolucion["periodo"], rotation=45, ha="right")
ax1.yaxis.set_major_formatter(mticker.FuncFormatter(ARS_FMT))
ax1.set_title("Facturación vs. Margen por Período", fontweight="bold", fontsize=13)
ax1.set_ylabel("ARS")
ax1.legend()

plt.tight_layout()
plt.savefig(ANALYTICS_DIR / "reports" / "grafico_evolucion_mensual.png", dpi=150, bbox_inches="tight")
plt.show()

df_evolucion
```


    
![png](analisis_rentabilidad_files/analisis_rentabilidad_15_0.png)
    





<div>
<style scoped>
    .dataframe tbody tr th:only-of-type {
        vertical-align: middle;
    }

    .dataframe tbody tr th {
        vertical-align: top;
    }

    .dataframe thead th {
        text-align: right;
    }
</style>
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>anio</th>
      <th>mes</th>
      <th>pedidos</th>
      <th>facturacion</th>
      <th>costo_total</th>
      <th>margen</th>
      <th>unidades</th>
      <th>margen_pct</th>
      <th>ticket_promedio</th>
      <th>periodo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>2025</td>
      <td>1</td>
      <td>40</td>
      <td>513109.00</td>
      <td>211805.6</td>
      <td>301303.40</td>
      <td>100</td>
      <td>58.7</td>
      <td>12827.72</td>
      <td>2025-01</td>
    </tr>
    <tr>
      <th>1</th>
      <td>2025</td>
      <td>2</td>
      <td>28</td>
      <td>594006.00</td>
      <td>199742.2</td>
      <td>394263.80</td>
      <td>107</td>
      <td>66.4</td>
      <td>21214.50</td>
      <td>2025-02</td>
    </tr>
    <tr>
      <th>2</th>
      <td>2025</td>
      <td>3</td>
      <td>42</td>
      <td>507585.00</td>
      <td>238563.0</td>
      <td>269022.00</td>
      <td>189</td>
      <td>53.0</td>
      <td>12085.36</td>
      <td>2025-03</td>
    </tr>
    <tr>
      <th>3</th>
      <td>2025</td>
      <td>4</td>
      <td>52</td>
      <td>2073935.01</td>
      <td>720236.4</td>
      <td>1353698.61</td>
      <td>310</td>
      <td>65.3</td>
      <td>39883.37</td>
      <td>2025-04</td>
    </tr>
    <tr>
      <th>4</th>
      <td>2025</td>
      <td>5</td>
      <td>56</td>
      <td>463612.00</td>
      <td>222602.6</td>
      <td>241009.40</td>
      <td>143</td>
      <td>52.0</td>
      <td>8278.79</td>
      <td>2025-05</td>
    </tr>
    <tr>
      <th>5</th>
      <td>2025</td>
      <td>6</td>
      <td>52</td>
      <td>1003719.00</td>
      <td>377122.6</td>
      <td>626596.40</td>
      <td>263</td>
      <td>62.4</td>
      <td>19302.29</td>
      <td>2025-06</td>
    </tr>
    <tr>
      <th>6</th>
      <td>2025</td>
      <td>7</td>
      <td>54</td>
      <td>1149778.00</td>
      <td>468846.4</td>
      <td>680931.60</td>
      <td>300</td>
      <td>59.2</td>
      <td>21292.19</td>
      <td>2025-07</td>
    </tr>
    <tr>
      <th>7</th>
      <td>2025</td>
      <td>8</td>
      <td>76</td>
      <td>928815.95</td>
      <td>483199.2</td>
      <td>445616.75</td>
      <td>294</td>
      <td>48.0</td>
      <td>12221.26</td>
      <td>2025-08</td>
    </tr>
    <tr>
      <th>8</th>
      <td>2025</td>
      <td>9</td>
      <td>64</td>
      <td>953210.00</td>
      <td>373549.8</td>
      <td>579660.20</td>
      <td>280</td>
      <td>60.8</td>
      <td>14893.91</td>
      <td>2025-09</td>
    </tr>
    <tr>
      <th>9</th>
      <td>2025</td>
      <td>10</td>
      <td>57</td>
      <td>469531.98</td>
      <td>204684.4</td>
      <td>264847.58</td>
      <td>118</td>
      <td>56.4</td>
      <td>8237.40</td>
      <td>2025-10</td>
    </tr>
    <tr>
      <th>10</th>
      <td>2025</td>
      <td>11</td>
      <td>46</td>
      <td>278621.00</td>
      <td>114893.6</td>
      <td>163727.40</td>
      <td>54</td>
      <td>58.8</td>
      <td>6056.98</td>
      <td>2025-11</td>
    </tr>
    <tr>
      <th>11</th>
      <td>2025</td>
      <td>12</td>
      <td>37</td>
      <td>798970.00</td>
      <td>263481.4</td>
      <td>535488.60</td>
      <td>130</td>
      <td>67.0</td>
      <td>21593.78</td>
      <td>2025-12</td>
    </tr>
  </tbody>
</table>
</div>



## 8. Análisis de clientes (Pareto)

**Pregunta:** ¿El 80% de los ingresos viene de pocos clientes?

> 🔒 **Nota sobre privacidad de datos:** Por razones de seguridad y confidencialidad comercial, los nombres de los clientes minoristas reales mostrados en este reporte han sido anonimizados y reemplazados algorítmicamente por identidades ficticias. Los clientes corporativos (mayoristas) conservan identificadores genéricos.



```python
df_clientes = analisis_pareto_clientes(df)

# Top 15 clientes por facturación para el gráfico de barras
TOP_N = 15
df_top15 = df_clientes.head(TOP_N).copy()
# Invertir para que el mayor quede arriba en el gráfico horizontal
df_top15 = df_top15.iloc[::-1].reset_index(drop=True)

fig, axes = plt.subplots(1, 2, figsize=(16, 6))

# --- Gráfico 1: Top 15 clientes por facturación ---
colores_top = ["#0F3460" if top else "#A8C4E0" for top in df_top15["es_top_80"]]
bars = axes[0].barh(df_top15["cliente"], df_top15["facturacion"], color=colores_top, height=0.6)

# Etiquetas de valor al final de cada barra
for bar, val in zip(bars, df_top15["facturacion"]):
    axes[0].text(
        bar.get_width() + 500, bar.get_y() + bar.get_height() / 2,
        f"${val:,.0f}", va="center", ha="left", fontsize=8, color="#333"
    )

axes[0].set_title(f"Top {TOP_N} Clientes por Facturación\n(azul oscuro = parte del top 80%)", fontweight="bold")
axes[0].xaxis.set_major_formatter(mticker.FuncFormatter(ARS_FMT))
axes[0].set_xlabel("Facturación (ARS)")
axes[0].tick_params(axis="y", labelsize=9)
axes[0].spines["top"].set_visible(False)
axes[0].spines["right"].set_visible(False)

# --- Gráfico 2: Curva de Pareto sobre todos los clientes ---
# Usar índice numérico en lugar de nombres para no apilar texto
axes[1].plot(
    range(len(df_clientes)),
    df_clientes["acumulado_pct"],
    color="#0F3460", linewidth=2
)
axes[1].fill_between(
    range(len(df_clientes)),
    df_clientes["acumulado_pct"],
    alpha=0.15, color="#0F3460"
)
axes[1].axhline(80, color="#dc3545", linestyle="--", linewidth=1.2, label="80% de la facturación")

# Marcar cuántos clientes llegan al 80%
n_top80 = df_clientes["es_top_80"].sum()
axes[1].axvline(n_top80, color="#dc3545", linestyle=":", linewidth=1, alpha=0.7)
axes[1].annotate(
    f"{n_top80} clientes\ngeneran el 80%",
    xy=(n_top80, 80), xytext=(n_top80 + 15, 60),
    fontsize=8, color="#dc3545",
    arrowprops=dict(arrowstyle="->", color="#dc3545", lw=1)
)

axes[1].set_title(f"Curva de Pareto — % Acumulado de Facturación\n(sobre los {len(df_clientes)} clientes totales)", fontweight="bold")
axes[1].set_ylabel("% Acumulado de Facturación")
axes[1].set_xlabel("Clientes (ordenados de mayor a menor facturación)")
axes[1].set_xlim(0, len(df_clientes))
axes[1].set_ylim(0, 105)
axes[1].legend(fontsize=9)
axes[1].spines["top"].set_visible(False)
axes[1].spines["right"].set_visible(False)

plt.tight_layout()
plt.savefig(ANALYTICS_DIR / "reports" / "grafico_pareto_clientes.png", dpi=150, bbox_inches="tight")
plt.show()

clientes_top = df_clientes[df_clientes["es_top_80"]]
print(f"\n📌 {len(clientes_top)} de {len(df_clientes)} clientes generan el 80% de la facturación.")
print(f"\n🏆 Top 5 clientes del año:")
for _, row in df_clientes.head(5).iterrows():
    print(f"   {row['cliente']:<25} ${row['facturacion']:>10,.0f}   ({row['pedidos']} pedido/s)")

```


    
![png](analisis_rentabilidad_files/analisis_rentabilidad_17_0.png)
    


    
    📌 46 de 336 clientes generan el 80% de la facturación.
    
    🏆 Top 5 clientes del año:
       Souvenirs SRL             $ 1,429,650   (8 pedido/s)
       Municipalidad Centro      $ 1,166,400   (8 pedido/s)
       Eventos y Fiestas         $ 1,019,700   (6 pedido/s)
       Sindicato de Empleados    $   977,400   (6 pedido/s)
       Colegio San Martin        $   928,350   (5 pedido/s)
    

## 9. Comparación costos reales vs. precio de mercado (SerpApi)

**Pregunta:** ¿El costo de filamento que pagamos a nuestro proveedor actual es más barato o más caro que el precio de mercado?



```python
# Comparación: costo de filamento del proveedor actual vs. precio de mercado (SerpApi)
import pandas as pd

if 'serpapi_precio_pla_por_gramo' not in df.columns:
    print('⚠️ El DataFrame no tiene columnas de SerpApi. Verificá que la celda 4 se ejecutó correctamente.')
else:
    # Las columnas conf_costo_pla_por_gramo / conf_costo_silk_por_gramo
    # vienen de configuraciones.costo_filamento_normal / costo_filamento_silk
    # que están almacenados en ARS/kg (no ARS/g)
    pla_proveedor_kg  = df['conf_costo_pla_por_gramo'].iloc[0]   # valor real es $/kg
    silk_proveedor_kg = df['conf_costo_silk_por_gramo'].iloc[0]  # valor real es $/kg

    pla_mercado_kg  = df['serpapi_precio_pla_por_gramo'].iloc[0]  * 1000
    silk_mercado_kg = df['serpapi_precio_silk_por_gramo'].iloc[0] * 1000

    def conclusion(proveedor, mercado):
        if proveedor is None:
            return 'N/A'
        diff = mercado - proveedor
        emoji = '✅' if proveedor <= mercado else '⚠️'
        label = 'Proveedor más barato' if proveedor <= mercado else 'Mercado más barato'
        return f'{emoji} {label} (diferencia: ${abs(diff):,.0f}/kg)'

    resumen = pd.DataFrame([
        {
            'Material':                  'PLA',
            'Proveedor actual (ARS/kg)':  f'${pla_proveedor_kg:,.0f}',
            'Mercado Google Shopping (ARS/kg)': f'${pla_mercado_kg:,.0f}',
            'Conclusión':                conclusion(pla_proveedor_kg, pla_mercado_kg),
        },
        {
            'Material':                  'PLA Silk',
            'Proveedor actual (ARS/kg)':  f'${silk_proveedor_kg:,.0f}',
            'Mercado Google Shopping (ARS/kg)': f'${silk_mercado_kg:,.0f}',
            'Conclusión':                conclusion(silk_proveedor_kg, silk_mercado_kg),
        }
    ])

    display(resumen)

    fuente_pla  = precios_mercado.get('fuente_PLA', 'Fallback manual')
    fuente_silk = precios_mercado.get('fuente_PLA_Silk', 'Fallback manual')
    qty_pla     = precios_mercado.get('cantidad_publicaciones_PLA', 0)
    qty_silk    = precios_mercado.get('cantidad_publicaciones_Silk', 0)

    print(f'\n📊 Fuente PLA:  {fuente_pla} ({qty_pla} publicaciones consultadas)')
    print(f'📊 Fuente Silk: {fuente_silk} ({qty_silk} publicaciones consultadas)')

```


<div>
<style scoped>
    .dataframe tbody tr th:only-of-type {
        vertical-align: middle;
    }

    .dataframe tbody tr th {
        vertical-align: top;
    }

    .dataframe thead th {
        text-align: right;
    }
</style>
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>Material</th>
      <th>Proveedor actual (ARS/kg)</th>
      <th>Mercado Google Shopping (ARS/kg)</th>
      <th>Conclusión</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>PLA</td>
      <td>$29,000</td>
      <td>$18,990</td>
      <td>⚠️ Mercado más barato (diferencia: $10,010/kg)</td>
    </tr>
    <tr>
      <th>1</th>
      <td>PLA Silk</td>
      <td>$35,600</td>
      <td>$23,190</td>
      <td>⚠️ Mercado más barato (diferencia: $12,410/kg)</td>
    </tr>
  </tbody>
</table>
</div>


    
    📊 Fuente PLA:  SerpApi / Google Shopping (39 publicaciones consultadas)
    📊 Fuente Silk: SerpApi / Google Shopping (37 publicaciones consultadas)
    

## 10. Alertas — Productos de baja rentabilidad

**Pregunta:** ¿Existen productos con margen negativo o con rentabilidad porcentual significativamente baja comparada con el promedio del catálogo?



```python
df_negativos = detectar_productos_margen_negativo(df)

if df_negativos.empty:
    print("✅ No se detectaron productos con margen negativo. Sin embargo, existen diferencias importantes en la rentabilidad relativa:")
    print("\n--- Top 3 productos con MENOR margen porcentual ---")
    por_producto = calcular_margen_por_producto(df)
    display(por_producto.nsmallest(3, 'margen_pct')[["producto", "unidades_vendidas", "facturacion", "margen_pct"]])
else:
    print(f"⚠️ Se detectaron {len(df_negativos)} producto(s) con margen negativo:")
    display(df_negativos[["producto", "unidades_vendidas", "facturacion", "costo_total", "margen", "margen_pct"]])

```

    ✅ No se detectaron productos con margen negativo. Sin embargo, existen diferencias importantes en la rentabilidad relativa:
    
    --- Top 3 productos con MENOR margen porcentual ---
    


<div>
<style scoped>
    .dataframe tbody tr th:only-of-type {
        vertical-align: middle;
    }

    .dataframe tbody tr th {
        vertical-align: top;
    }

    .dataframe thead th {
        text-align: right;
    }
</style>
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>producto</th>
      <th>unidades_vendidas</th>
      <th>facturacion</th>
      <th>margen_pct</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>14</th>
      <td>Vaso › chop (estándar 15cm)</td>
      <td>27</td>
      <td>224179.0</td>
      <td>26.6</td>
    </tr>
    <tr>
      <th>16</th>
      <td>Lapicero › los simpsons (estándar 10cm)</td>
      <td>26</td>
      <td>140592.0</td>
      <td>28.7</td>
    </tr>
    <tr>
      <th>19</th>
      <td>Lapicero › garrito gato (estándar 10cm)</td>
      <td>13</td>
      <td>67798.0</td>
      <td>32.3</td>
    </tr>
  </tbody>
</table>
</div>


## 11. Conclusiones de negocio

> ✍️ **Esta es la sección más importante del notebook.**
> Resume qué aprendimos del análisis y qué decisiones de negocio se desprenden de los datos.

---

### Hallazgos principales

#### Rentabilidad general
- **Dato:** El negocio presenta una facturación total de $9,73 M y un margen estimado del 60,2% sobre ventas.
- **Interpretación:** La estructura de costos actual es saludable a nivel general.
- **Acción:** Mantener el mark-up actual para la mayoría del catálogo, pero auditar desviaciones.

#### Productos de baja rentabilidad
- **Dato:** No se detectaron productos con margen negativo. Sin embargo, variantes como 'Vaso chop' (26,6%) y 'Lapicero los simpsons' (28,7%) presentan márgenes significativamente inferiores al promedio.
- **Interpretación:** Existen diferencias importantes en la rentabilidad relativa que reducen el margen global.
- **Acción:** Revisar la estructura de costos (tiempo de impresión/peso) o aumentar el precio de venta de las variantes con margen < 30%.

#### Concentración de clientes
- **Dato:** 46 de 336 clientes (13,7%) generan aproximadamente el 80% de la facturación.
- **Interpretación:** Existe una alta concentración de ingresos en un grupo reducido de clientes (pedidos corporativos y mayoristas).
- **Acción:** Priorizar estrategias de fidelización y recompra activa para este segmento de alto valor.

#### Evolución mensual
- **Dato:** Abril de 2025 fue el período de mayor facturación ($2,07 M).
- **Interpretación:** Picos atípicos impulsados por pedidos corporativos específicos.
- **Acción:** Utilizar el historial para anticipar requerimientos de stock (filamento) y capacidad productiva en temporadas altas.

#### Costo de filamento
- **Dato:** PLA: proveedor $29.000/kg vs mercado ~$20.723/kg (diferencia >39%). PLA Silk: proveedor $35.600/kg vs mercado ~$23.190/kg (diferencia >53%).
- **Interpretación:** El costo registrado del proveedor actual es superior a los precios de referencia promedio obtenidos en Google Shopping.
- **Acción:** Evaluar proveedores alternativos para negociar mejores precios mayoristas, considerando calidad y envíos.

---

## 12. Limitaciones del análisis

- **Margen estimado:** Los costos se recalculan utilizando los parámetros de configuración actuales del sistema. Por lo tanto, el margen obtenido representa una estimación bajo la estructura de costos vigente y no necesariamente el costo histórico exacto de cada pedido.
- **Costos indirectos:** El análisis puede no incluir la totalidad de costos fijos del negocio (luz, desgaste de máquinas, etc) que no están modelados en la base de datos.
- **Precios de mercado:** Los precios obtenidos mediante Google Shopping (SerpApi) son referencias de mercado. Pueden variar por marca, proveedor, envío y volumen, y no representan necesariamente una comparación contable exacta.
- **Privacidad:** Los clientes minoristas fueron anonimizados inmediatamente luego de su extracción SQL para proteger la privacidad comercial.

