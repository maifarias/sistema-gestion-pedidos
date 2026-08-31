# 📊 Printeando3D — Dashboard de Rentabilidad

Dashboard interactivo desarrollado en Tableau Public como capa de Business Intelligence del módulo Analytics.

El dashboard permite explorar los principales indicadores de ventas y rentabilidad del emprendimiento a partir del dataset procesado por el pipeline de datos.

## 🔗 Dashboard interactivo

📈 **[Ver Dashboard de Rentabilidad en Tableau Public](https://public.tableau.com/views/Printeando3D-DashboarddeRentabilidad/Dashboard1?:language=en-US&publish=yes&:sid=&:redirect=auth&:display_count=n&:origin=viz_share_link)**

---

## 📊 Vistas principales

| Vista | Descripción |
|---|---|
| **Facturación Mensual** | Evolución de la facturación a lo largo del año para identificar tendencias y picos de ventas. |
| **Rentabilidad por Categoría** | Comparación entre margen absoluto y margen porcentual para identificar categorías de mayor impacto y rentabilidad. |
| **Top 5 Clientes** | Identificación de los clientes con mayor contribución a la facturación. |

---

## 🔎 Interactividad

El dashboard incorpora filtros cruzados entre las visualizaciones.

Al seleccionar un cliente en **Top 5 Clientes**, el resto de las visualizaciones se actualiza automáticamente para analizar su comportamiento de compra por período y categoría.

---

## 🔄 Actualización del dashboard

El dashboard consume un dataset CSV generado por el pipeline de Analytics.

Para actualizarlo con nuevos datos:

1. Ejecutar el pipeline de extracción y procesamiento:
   ```bash
   python automation/generate_report.py
   ```
2. El pipeline genera un nuevo dataset consolidado en:
   `data/data_tableau_YYYY-MM.csv`
3. Abrir el proyecto en Tableau Public.
4. Desde **Fuente de datos** (Data Source), seleccionar la conexión de texto utilizada actualmente.
5. Editar la conexión y seleccionar el nuevo archivo CSV.
6. Actualizar los datos y verificar las visualizaciones.
7. Publicar los cambios mediante **Servidor → Tableau Public → Guardar en Tableau Public**.

---

## 🛠️ Tecnología

* **Tableau Public** — Visualización y Business Intelligence
* **CSV** — Dataset procesado utilizado como fuente
* **Python / Pandas** — Preparación y transformación de datos