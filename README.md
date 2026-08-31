# 🖨️ Printeando3D — ERP & Analytics Pipeline

Un sistema integral (ERP/CRM) diseñado a medida para resolver los desafíos operativos y financieros de un taller de impresión 3D. El proyecto abarca desde el desarrollo Full-Stack para la gestión diaria de pedidos e inventario, hasta un pipeline de Data Analytics para transformar los datos operativos en información accionable para el negocio.

## 📌 Arquitectura del Proyecto

El proyecto está estructurado en tres módulos principales:

### 1. 💻 Frontend (Web App)
Interfaz de usuario moderna y responsiva para la gestión operativa del taller.
* **Stack:** React, Next.js 14, Tailwind CSS, TypeScript.
* **Características:**
  * Gestión de catálogo jerárquico (Categorías > Modelos > Variantes).
  * Control de inventario de rollos de filamento por color, tipo y peso (gramos).
  * Panel de control de pedidos, clientes y seguimiento logístico.

### 2. ⚙️ Backend (API & Lógica de Negocio)
Servidor robusto que maneja la lógica de presupuestos y la persistencia de datos.
* **Stack:** Java 17, Spring Boot, Spring Data JPA, Hibernate, MySQL.
* **Características:**
  * **Motor de presupuestos:** Algoritmo que genera precios automáticamente basados en costos dinámicos de material (PLA/Silk), horas de impresión, horas de diseño y margen de ganancia global.
  * Modelo de datos relacional normalizado para garantizar la integridad transaccional.
  * API RESTful estructurada.

### 3. 📊 Analytics & Business Intelligence
Módulo de análisis de datos que transforma los registros transaccionales en decisiones estratégicas de negocio.
* **Stack:** Python, Pandas, SQLAlchemy, SerpApi (Google Shopping), Matplotlib, Tableau.
* **Características:**
  * **Extracción de datos (SQL):** Consultas complejas (JOINs) a la base de datos MySQL para reconstruir el historial financiero.
  * **Enriquecimiento (API):** Integración con Google Shopping (vía SerpApi) para comparar el costo del proveedor actual de filamentos con precios de referencia del mercado obtenidos mediante Google Shopping.
  * **Análisis de rentabilidad:** Procesamiento de datos transaccionales para evaluar márgenes por producto, concentración de clientes, evolución de ventas y competitividad del costo de insumos
  * **Automatización:** Script en Python que genera reportes ejecutivos automatizados en Excel.
  * **Visualización:** Dashboard interactivo en Tableau Public para monitoreo de KPIs de ventas, costos y rentabilidad.

---

## 📂 Estructura del Repositorio

```text
/
├── frontend/             # Next.js App
├── api/                  # Spring Boot API
└── analytics/            # Python Scripts, Notebooks y Reportes
    ├── README.md         # Documentación del pipeline analítico
    ├── automation/       # Script automatizado de extracción y reportes
    ├── dashboard/        # Documentación, capturas y archivos fuente de Tableau
    ├── data/             # Datasets exportados (CSV) para Tableau
    ├── notebooks/        # Jupyter Notebook principal de análisis
    └── src/              # Módulos Python (DB, integraciones, métricas)
```

## 🔍 Destacados (Showcase)

Si estás revisando este repositorio como portfolio, te recomiendo mirar:
1. **[Dashboard de Rentabilidad](./analytics\tableau\dashboard.png):** Dashboard interactivo desarrollado en Tableau Public para explorar KPIs de ventas, costos, márgenes y rentabilidad.
2. **[El Análisis de Rentabilidad Completo](./analytics/notebooks/analisis_rentabilidad.md):** Recorrido de extremo a extremo desde la extracción de datos mediante SQL hasta la generación de conclusiones accionables de negocio.
3. **[Integración con SerpApi](./analytics/src/integrations/serpapi.py):** Integración con Google Shopping para obtener precios de referencia y enriquecer el análisis de costos de insumos.
4. **[La Lógica de Costos (Java)](./api/src/main/java\com\printeando3d\gestion_pedidos\service\CalculadoraDePrecios.java ):** Motor de presupuestos que calcula precios considerando materiales, tiempos de impresión, diseño y margen de ganancia.

---

## 🛠️ Instalación y Uso Local

### Backend (Spring Boot)
1. Asegúrate de tener MySQL corriendo en el puerto `3306`.
2. Crea una base de datos local llamada `printeando3d_BBDD`.
3. Navega a la carpeta `/api`.
4. Ejecuta el proyecto mediante tu IDE o con Maven: `./mvnw spring-boot:run`

### Frontend (Next.js)
1. Navega a la carpeta `/frontend`.
2. Instala las dependencias: `npm install`
3. Crea un archivo `.env.local` con: `NEXT_PUBLIC_API_URL=http://localhost:8081` (o tu puerto).
4. Inicia el servidor de desarrollo: `npm run dev`

### Analytics (Python)
1. Navega a `/analytics`.
2. Activa un entorno virtual e instala dependencias: `pip install -r requirements.txt`
3. Copia `.env.example` a `.env` y configura tus credenciales de BD y SerpApi.
4. Para generar un reporte automatizado: `python automation/generate_report.py`
