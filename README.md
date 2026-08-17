# 🖨️ Printeando3D - Sistema de Gestión

Un sistema integral (ERP/CRM) diseñado a medida para gestionar un taller de impresión 3D. Controla el catálogo de productos, el inventario de filamentos, genera presupuestos precisos y administra la logística de pedidos y entregas.

## 🚀 Tecnologías

* **Frontend:** React, Next.js 14, Tailwind CSS, TypeScript.
* **Backend:** Java 17, Spring Boot, Spring Data JPA.
* **Base de Datos:** MySQL.

## ✨ Características Principales

* **Calculadora de Presupuestos:** Genera precios automáticamente basados en costos de material (PLA/Silk), horas de impresión, horas de diseño y un margen de ganancia global.
* **Gestión de Inventario:** Control estricto de rollos de filamento por color y peso (gramos). Permite añadir stock y calcula alertas de bajo inventario.
* **Catálogo Dinámico:** Arquitectura estructurada en Categorías > Modelos > Variantes, almacenando medidas, peso y horas requeridas por cada variante.
* **Historial y Logística:** Seguimiento completo de pedidos con cambios de estado y sistema de coordinación de envíos/puntos de encuentro.

## ⚙️ Instalación y Uso Local

### Backend (Spring Boot)
1. Asegúrate de tener MySQL corriendo en el puerto `3306`.
2. Crear una base de datos local (revisa el archivo `application.properties` de Spring Boot para confirmar el nombre, por defecto es `printeando3d_BBDD`).
3. Navega a la carpeta `/gestion-pedidos`.
4. Ejecuta el proyecto mediante tu IDE (Eclipse, IntelliJ, VSCode) o con Maven: `./mvnw spring-boot:run`

### Frontend (Next.js)
1. Navega a la carpeta `/frontend`.
2. Instala las dependencias: `npm install`
3. Crea un archivo `.env.local` con: `NEXT_PUBLIC_API_URL=http://localhost:8081` (o el puerto en el que corra tu backend).
4. Inicia el servidor de desarrollo: `npm run dev`
5. Abre `http://localhost:3000` en tu navegador.
