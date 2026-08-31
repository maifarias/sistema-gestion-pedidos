# 📊 Printeando3D Analytics

Extensión analítica del [Sistema de Gestión de Pedidos](../README.md).
Transforma los datos operativos del emprendimiento en información accionable para el negocio.

> **Progresión del proyecto:**
> `Sistema de gestión` ➔ `Datos reales` ➔ `Analytics` ➔ `Automatización` ➔ `Decisiones de negocio`

---

## 📌 Preguntas de negocio

1. ¿Cuál es el margen estimado de cada producto según la estructura de costos actual?
2. ¿Existen productos de baja rentabilidad o margen negativo?
3. ¿El 80% de los ingresos viene de pocos clientes? (Análisis de Pareto)
4. ¿Cómo evolucionan la facturación y el margen mes a mes?
5. ¿Nuestro costo de filamento es competitivo frente al mercado (Google Shopping)?

---

## 🏗️ Arquitectura del pipeline

```text
MySQL (base transaccional)
        │
        ▼
Consultas SQL
JOINs · agregaciones · extracción
        │
        ▼
Python / Pandas
Limpieza · transformación · cálculo de costos
        │
        ├───────────────┐
        ▼               │
Cálculo de KPIs         │
y análisis              │
        ▲               │
        │               │
SerpApi ────────────────┘
Google Shopping
benchmark de precios
        │
        ▼
┌───────────────────┬────────────────────┐
│ Excel             │ CSV                │
│ Reporte ejecutivo │ Dataset Tableau    │
└─────────┬─────────┴─────────┬──────────┘
          │                   │
          ▼                   ▼
   Decisiones de negocio   Tableau Public
                           Dashboard BI
```

---

## 🔍 Análisis principal

El análisis de rentabilidad es el núcleo del módulo Analytics.

📓 [Ver notebook interactivo](./notebooks/analisis_rentabilidad.ipynb)

📄 [Leer análisis completo](./notebooks/analisis_rentabilidad.md)

El análisis utiliza datos transaccionales del sistema para:

- Recalcular costos con la estructura vigente;
- Analizar margen por producto;
- Detectar productos de baja rentabilidad;
- Estudiar la concentración de ingresos mediante Pareto;
- Analizar la evolución mensual;
- Comparar el costo del filamento con precios de referencia del mercado.

---

## 📊 Dashboard de Business Intelligence

Como capa de visualización del análisis, se desarrolló un dashboard interactivo en Tableau Public para explorar los principales indicadores de rentabilidad del negocio.

Principales indicadores:

- Facturación y margen estimado
- Rentabilidad por producto
- Concentración de ingresos por cliente
- Evolución mensual de ventas y margen
- Comparación del costo de filamento frente a precios de referencia del mercado

---

## 💻 Stack Técnico

| Capa | Tecnología |
|---|---|
| **Base de Datos** | MySQL (compartida con el sistema de gestión ERP) |
| **Extracción** | SQLAlchemy + Consultas SQL parametrizadas (JOINs de 6 tablas) |
| **Procesamiento** | Python 3.12 · Pandas · NumPy |
| **Integración API** | SerpApi (Motor de Google Shopping) |
| **Reportes** | openpyxl (Excel con formato automático) |
| **Visualización** | Matplotlib · Seaborn · Tableau Public |
| **Automatización** | Script Python listo para Windows Task Scheduler / Cron |

---

## 📂 Estructura

`	ext
analytics/
├── automation/
│   └── generate_report.py          # Pipeline automatizado completo
├── dashboard/
│   ├── dashboard.png               # Captura de pantalla del dashboard interactivo
│   ├── Printeando3D - Dashboard de Rentabilidad.twb # Archivo fuente de Tableau
│   └── README.md                   # Documentación y enlaces del dashboard de Tableau
├── data/
│   └── sample_data.csv             # Dataset anonimizado para demostración
├── notebooks/
│   ├── analisis_rentabilidad.md    # Análisis completo y conclusiones ejecutivas
│   └── analisis_rentabilidad.ipynb # Análisis interactivo completo
├── reports/                        # Reportes Excel autogenerados (ignorado en git)
├── src/
│   ├── analytics/
│   │   └── metrics.py              # Cálculos de negocio con Pandas
│   ├── database/
│   │   └── queries.py              # Queries SQL de extracción
│   └── integrations/
│       └── serpapi.py              # Integración con Google Shopping
├── .env.example                    # Plantilla de variables de entorno
└── requirements.txt                # Dependencias de Python
`

---

## 🚀 Cómo ejecutar

### Requisitos previos
```bash
cd analytics
pip install -r requirements.txt
cp .env.example .env
# Editar .env con credenciales de MySQL y SerpApi
```

### Opción A - Con MySQL (datos reales)
Genera el reporte Excel automatizado consultando la base de datos viva:
```bash
python automation/generate_report.py
```

### Opción B - Modo Demo (sin MySQL)
Ejecuta el pipeline utilizando datos locales de muestra (`sample_data.csv`):
```bash
python automation/generate_report.py --sample
```

### Notebook Interactivo
```bash
jupyter notebook notebooks/analisis_rentabilidad.ipynb
```

---

## 🔒 Privacidad de Datos y Limitaciones

* **Anonimización:** Los clientes minoristas son anonimizados durante el proceso de análisis antes de generar los resultados incluidos en el portfolio. Esto permite proteger la privacidad comercial manteniendo la integridad estadística del análisis.
* **Precios de mercado:** Los precios obtenidos mediante SerpApi (Google Shopping) son referencias de mercado (mediana de publicaciones activas), no costos contables estrictos. Se utilizan exclusivamente como benchmark de competitividad del proveedor actual.
* **Seguridad:** Ningún dato sensible, contraseña o API key se sube al repositorio (`.env` está ignorado).
* **Costos históricos:** Los márgenes se recalculan utilizando los parámetros de costo vigentes en el sistema. Por este motivo, los resultados representan una estimación bajo la estructura de costos actual y no necesariamente el costo histórico exacto de cada pedido.

---

*Forma parte del proyecto Full-Stack [Sistema de Gestión de Pedidos](../README.md)*
