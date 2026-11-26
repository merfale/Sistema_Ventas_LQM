# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Personal de mostrador y administración de Panadería Miguelito**: gestiona catálogo de productos, cobra ventas en caja con emisión de comprobante QR de 80mm, administra clientes frecuentes, controla ingresos/ajustes de inventario con Kardex valorizado, consulta reportes de ventas y configura los datos del negocio.

## Product Purpose

Aplicación web de gestión comercial y punto de venta (POS) para **Panadería Miguelito** en soles peruanos (`S/`), integrando catálogo, caja con ticket térmico QR, clientes, inventario con Kardex por Costo Promedio Ponderado, reportes y configuración.

## Positioning

Reúne en una sola interfaz web directa y ligera el punto de venta con comprobante QR imprimible en 80mm y el control contable de inventario por Costo Promedio Ponderado (`backend-java` Spring Boot + `backend-js` Express).

## Operating Context

- Uso diario en mostrador y administración de panadería en Perú (`S/`, `DNI`/`RUC`, serie `B001`, impresión térmica `@media print` de `80mm`).

## Capabilities and Constraints

- **Siete módulos exactos (sin módulos ni widgets adicionales):**
  1. `#inicio` — Resumen rápido con acceso a Productos, Ventas e Inventario (`#resumenProductos`, `#resumenVentas`, `#resumenStockBajo`).
  2. `#productos` — Listado, búsqueda, filtro de inactivos, creación/edición, baja lógica y reactivación.
  3. `#ventas` (`#seccionVentas`) — Buscador de catálogo, selección/autocompletado de cliente, carrito con control de stock y emisión de comprobante QR.
  4. `#clientes` (`#seccionClientes`) — CRUD y búsqueda de clientes frecuentes.
  5. `#inventario` — Ingreso de stock (compra/horneada), ajuste manual (`MERMA`, `ROBO`, `SOBRANTE`) y Kardex analítico valorizado al seleccionar producto.
  6. `#reportes` (`#seccionReportes`) — Resumen e historial de ventas con visualización/impresión de comprobante QR.
  7. `#configuracion` (`#seccionConfiguracion`) — Datos del negocio para comprobante/alertas y CRUD de categorías.
- **Restricciones explícitas del usuario:**
  - **No romper nada** en ninguno de los módulos.
  - **Solo diseño, cero módulos ni funciones extra** fuera de lo existente.
  - **Cero sobretexto ni descripciones obvias** en los módulos: interfaz limpia, directa y respirable.

## Brand Commitments

- **Nombre comercial:** `Panadería Miguelito` (dinámico desde `/api/configuracion`).
- **Paleta obligatoria fijada por el usuario** (extraída de la referencia subida):
  - `#F8BFB8` (rosa pétalo suave)
  - `#D37F7F` (rosa terracota empolvado)
  - `#A1493F` (terracota rojizo profundo — acento principal)
  - `#B5824B` (caramelo tostado / bronce cálido)
  - `#CC8F3F` (ocre dorado / corteza miel)
  sobre fondo luminoso y limpio (`#FAF6F4` / `#FFFFFF`).
- **Rechazo explícito:** eliminar estética genérica de IA (emojis como iconos, textos de relleno explicando lo obvio, sombras/colores chillones).

## Evidence on Hand

- Código productivo completo en `public/`, `backend-js/` y `backend-java/` con pruebas de integración automatizadas.
- Referencia cromática exacta proporcionada por el usuario (`.user_uploaded/media_1795725340718_1c152a53.png`).

## Product Principles

1. **Silencio verbal, claridad visual:** los títulos y controles claros no necesitan subtítulos explicando lo evidente.
2. **Fidelidad funcional estricta:** rediseñar la forma visual sin inventar módulos, botones ni flujos no solicitados.
3. **Calidez orgánica con precisión operativa:** aplicar la paleta botánica terracota-rosa-ocre con contraste legible y orden limpio en tablas y formularios.
