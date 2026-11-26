---
name: Panadería Miguelito
description: Sistema operativo cálido y destilado para mostrador, punto de venta y Kardex valorizado.
colors:
  blush: "#f8bfb8"
  rose: "#d37f7f"
  russet: "#a1493f"
  russet-hover: "#883a31"
  russet-active: "#702e27"
  caramel: "#b5824b"
  caramel-ink: "#724e26"
  ochre: "#cc8f3f"
  ochre-ink: "#7a5019"
  bg: "#faf6f4"
  sheet: "#ffffff"
  sidebar: "#f5e9e6"
  sidebar-border: "#e8d4cf"
  sidebar-hover: "#eed8d3"
  subtle: "#fcf7f5"
  blush-soft: "#fdebe8"
  caramel-soft: "#f9f1e7"
  ochre-soft: "#fcf3e3"
  border: "#ead9d5"
  border-strong: "#dec3bd"
  ink: "#2a1816"
  ink-soft: "#6b4c48"
  ink-muted: "#7d5852"
  ok-ink: "#2d5a3c"
  ok-bg: "#eef7f0"
  ok-border: "#c5e1cc"
  danger-ink: "#8f2d24"
  danger-bg: "#fceceb"
  danger-border: "#f0c2bd"
typography:
  headline:
    fontFamily: "Archivo, system-ui, -apple-system, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, system-ui, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  subtitle:
    fontFamily: "Archivo, system-ui, -apple-system, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Archivo, system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Archivo, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "0.02em"
  mono:
    fontFamily: "Chivo Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.russet}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "9px 16px"
  button-primary-hover:
    backgroundColor: "{colors.russet-hover}"
    textColor: "{colors.sheet}"
  button-secondary:
    backgroundColor: "{colors.subtle}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "9px 16px"
  button-edit:
    backgroundColor: "{colors.ochre-soft}"
    textColor: "{colors.ochre-ink}"
    rounded: "{rounded.sm}"
    padding: "5px 11px"
  button-danger:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger-ink}"
    rounded: "{rounded.sm}"
    padding: "5px 11px"
  input-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "9px 11px"
  nav-item-active:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.russet}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
  card-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Panadería Miguelito

## Overview

**Creative North Star: "Papelería Cálida de Obrador"**

Panadería Miguelito es una herramienta operativa de mostrador y almacén diseñada con la serenidad de una papelería artesanal cálida y la disciplina numérica de un libro contable. La interfaz elimina por completo el ruido textual, los subtítulos obvios y los emojis decorativos para dejar que la paleta botánica terracota-rosa-ocre y la tipografía tabular ordenen los siete módulos habituales del negocio.

El sistema trabaja sobre superficies luminosas y planas en reposo, donde cada archivo, tabla y formulario se separa mediante filetes estructurales de `1px` y acentos precisos en rosa empolvado y terracota profundo. El contraste está calibrado para jornadas largas bajo iluminación intensa de mostrador, manteniendo continuidad directa con la impresión térmica de `80mm` del comprobante con código QR.

**Key Characteristics:**
- Silencio verbal: títulos directos y etiquetas claras sin descripciones redundantes.
- Paleta botánica fijada de 5 tonos (`#f8bfb8`, `#d37f7f`, `#a1493f`, `#b5824b`, `#cc8f3f`) sobre porcelana cálida (`#faf6f4`) y pliegos blancos (`#ffffff`).
- Elevación única por plano: bordes limpios de `1px` en reposo y sombra direccional reservada solo para modales y notificaciones toast.
- Cifras tabulares en `Chivo Mono` alineadas a la derecha para precios en soles (`S/`), cantidades, teléfonos y saldos de Kardex.

## Colors

La paleta parte de cinco muestras cálidas terracota-rosa-ocre acompañadas de neutros teñidos en cacao suave y dos tonos funcionales sobrios para entradas y bajas de inventario.

### Primary
- **Terracota Profundo (`russet`)**: Acción principal de botones de envío, estado activo de navegación, emblema lateral y alertas de agotamiento. Su tono hover (`russet-hover`) y activo (`russet-active`) aseguran contraste superior a `5.9:1` con texto blanco.
- **Rosa Empolvado (`rose`)**: Regla estructural en reposo bajo cabeceras de tabla (`1.5px`), borde del ítem activo en navegación lateral, divisor de encabezado modal y anillo de enfoque en campos de texto.
- **Rosa Pétalo (`blush`)**: Relleno sólido para el avatar del operador, el icono de Productos en Inicio, el marco resaltado del total en Caja (`blush-soft` + `blush`) y la selección de texto.

### Secondary
- **Caramelo Tostado (`caramel`)**: Etiquetas de categoría (`caramel-soft` con tinta `caramel-ink`) y cabecera de saldos en el Kardex valorizado.
- **Ocre Dorado (`ochre`)**: Icono sólido de Inventario en Inicio, botones de edición en tablas (`ochre-soft` con tinta `ochre-ink`), advertencia de stock bajo e indicador de confirmación en toasts.

### Neutral
- **Porcelana Cálida (`bg`)**: Lienzo general de la aplicación.
- **Pliego Blanco (`sheet`)**: Superficie principal de tarjetas, tablas, formularios, cabecera superior y modales.
- **Lino Rubor (`sidebar`)**: Riel de navegación lateral delimitado por `sidebar-border` y estado hover `sidebar-hover`.
- **Tinta Cacao (`ink`, `ink-soft`, `ink-muted`)**: Jerarquía tipográfica teñida hacia el terracota; evita grises fríos y garantiza ≥ `5.1:1` incluso en placeholders.
- **Filetes (`border`, `border-strong`)**: Separadores finos de `1px` para contenedores, filas de tabla y bordes de entrada.

### Named Rules
**The Quiet Rose Rule.** El tono `rose` (`#d37f7f`) actúa como filete arquitectónico en cabeceras de tabla, pestañas activas y focos, nunca como relleno de texto con bajo contraste.

**The Warm Neutral Rule.** Ningún gris neutro puro (`#666`, `#ccc`, `#eee`) entra en la interfaz; toda superficie y tinta hereda el matiz cálido de la paleta principal.

## Typography

**Display & Body Font:** `Archivo` (autoalojada en `public/fonts/`, pesos variables `400`–`700`, respaldo `system-ui, -apple-system, sans-serif`)
**Label/Mono Font:** `Chivo Mono` (autoalojada en `public/fonts/`, pesos variables `400`–`600`, respaldo `ui-monospace, monospace`)

**Character:** Grotesca técnica limpia y legible para trabajo continuo de mostrador, emparejada exclusivamente con monoespaciado tabular para importes `S/`, códigos internos, teléfonos, series de boleta y columnas numéricas del Kardex.

### Hierarchy
- **Headline** (`650`, `1.625rem` / `1.375rem` en módulos, `line-height: 1.2`, `letter-spacing: -0.02em`): Encabezado único principal (`<h1>`) de cada vista.
- **Title** (`650`, `1.25rem`, `line-height: 1.25`): Títulos secundarios de modales y tarjetas principales en Inicio.
- **Subtitle** (`600`, `1.0625rem`, `line-height: 1.3`): Encabezados de subpaneles en Punto de Venta, Inventario y Configuración.
- **Body** (`400`, `0.9375rem` base / `0.875rem` en tablas y formularios, `line-height: 1.5`): Contenido operativo, celdas de tabla y controles.
- **Label** (`650`, `0.75rem`, `letter-spacing: 0.02em`, mayúsculas): Cabeceras de columna en tablas y rótulos de resumen.
- **Mono** (`500`–`600`, `0.8125rem`–`1.375rem`, `tabular-nums`): Precios `S/`, códigos `#ID`, teléfonos, cantidades en carrito, serie `B001` y totales.

### Named Rules
**The Tabular Right-Edge Rule.** Todo precio, subtotal, cantidad en Kardex y total se compone en `Chivo Mono` con `font-variant-numeric: tabular-nums` alineado al margen derecho.

## Layout

Estructura lateral fija + lienzo fluido: barra lateral izquierda de `228px`, cabecera superior compacta con identidad fiscal del negocio y operador, y área principal acotada a `1380px` con relleno de `32px` en escritorio.

- **Inicio:** grilla de 3 columnas iguales (`repeat(3, minmax(0, 1fr))`, brecha `20px`) que colapsa a 1 columna bajo `900px`.
- **Punto de Venta:** división asimétrica de dos paneles (`minmax(0, 1.38fr) 390px`) que apila verticalmente bajo `1100px`.
- **Inventario y Configuración:** grilla simétrica de 2 columnas (`repeat(2, minmax(0, 1fr))`) que apila bajo `900px`.
- **Móvil (`<= 680px`):** el riel lateral pasa arriba con navegación envuelta (`flex-wrap: wrap`) mostrando los 7 módulos sin recorte horizontal; el catálogo POS elimina su altura fija para fluir con el scroll natural y oculta la columna separada de stock mostrándola bajo el nombre del producto.

## Elevation & Depth

El sistema es plano por defecto y separa planos mediante contraste tonal y bordes finos de `1px`. Las sombras difusas con desplazamiento vertical se reservan exclusivamente para capas flotantes que interrumpen el flujo (`modal-contenido` y `toast`).

### Shadow Vocabulary
- **Overlay Modal** (`box-shadow: 0 20px 44px -12px rgba(43, 24, 22, 0.24), 0 4px 14px -2px rgba(43, 24, 22, 0.1)`): Elevación de los modales de Producto, Cliente y Comprobante QR sobre el fondo oscurecido con `backdrop-filter: blur(2px)`.
- **Floating Toast** (`box-shadow: 0 12px 28px -6px rgba(43, 24, 22, 0.25)`): Elevación de las notificaciones transitorias en la esquina inferior derecha.

### Named Rules
**The Single-Elevation Rule.** Ninguna tarjeta o panel combina borde de `1px` con sombra difusa en reposo; las superficies fijas usan solo borde y las flotantes usan solo sombra.

## Shapes

- **Pliegos y Modales:** esquinas suavemente redondeadas (`14px` / `rounded.lg`).
- **Controles, Inputs, Navegación y Bloques de Resumen:** radio medio (`10px` / `rounded.md`).
- **Botones de Tabla y Controles Compactos:** radio contenido (`6px` / `rounded.sm`).
- **Pastillas de Estado, Avatar y Etiquetas de Categoría:** cápsula completa (`999px` / `rounded.pill`).
- **Tablas:** sin caja exterior redundante; se integran directo dentro del pliego mediante regla superior de `1px` y cabecera subrayada en `1.5px` `rose`.

## Components

### Buttons
Acciones claras y táctiles con transición rápida (`180ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Shape:** radio medio (`10px`) en acciones principales y radio contenido (`6px`) en acciones de fila.
- **Primary:** relleno `russet` con texto `sheet` (`padding: 9px 16px`, `11px 16px` en formularios de ancho completo).
- **Secondary:** relleno `subtle`, borde `border-strong` y texto `ink`; usado uniformemente en todos los botones `Actualizar` y `Cancelar`.
- **Table Actions:** `Editar` y `QR` en `ochre-soft` con tinta `ochre-ink`; `Eliminar` en `danger-bg` con tinta `danger-ink`; `Reactivar` en `ok-bg` con tinta `ok-ink`.

### Cards / Containers
- **Corner Style:** `14px` (`rounded.lg`).
- **Background:** `sheet` (`#ffffff`).
- **Border:** `1px solid` `border` (`#ead9d5`), transicionando a `rose` en tarjetas navegables de Inicio.
- **Internal Padding:** `24px` en escritorio, `16px` en móvil.

### Inputs / Fields
- **Style:** fondo `sheet`, borde `1px solid` `border-strong`, radio `10px`, relleno `9px 11px`.
- **Focus:** borde `rose` con anillo `0 0 0 3px rgba(211, 127, 127, 0.22)`.
- **Disabled:** fondo `sidebar` con tinta `ink-soft`.

### Navigation
- **Desktop:** riel lateral izquierdo (`228px`) en `sidebar` con iconos lineales SVG de `1.75px`; el elemento activo cambia a fondo `sheet`, borde `rose` y texto `russet`.
- **Mobile (`<= 680px`):** barra superior con enlaces envueltos (`flex-wrap: wrap`) sin recortes horizontales.

### Summary Strips & Analytical Kardex
- **Summary Strip (`.kardex-resumen`):** grilla de pista `1px` (`gap: 1px` sobre fondo `border`) que garantiza divisores internos exactos de `1px` sin bordes exteriores duplicados.
- **Comprobante QR (`#modalComprobante`):** barra superior de vista previa separada del ticket punteado y reglas `@media print` dedicadas para rollo térmico de `80mm` con tipografía mínima de `12px`.

## Do's and Don'ts

### Do:
- **Do** usar `Chivo Mono` con `tabular-nums` y alineación derecha en precios, teléfonos, códigos, subtotales y columnas del Kardex.
- **Do** mantener una única jerarquía de botón (`btn-secundario` para `Actualizar`, `btn-primario` para envíos principales) en todos los módulos.
- **Do** usar iconos SVG lineales consistentes de `1.75px`–`2px` sobre contraste ≥ `3:1`.
- **Do** preservar la regla `1.5px solid #d37f7f` en cabeceras de tabla y bordes activos para sostener la presencia de la paleta en todas las vistas.

### Don't:
- **Don't** agregar subtítulos obvios ni párrafos explicativos debajo de encabezados claros como `Productos`, `Clientes`, `Inventario` o `Configuración`.
- **Don't** usar emojis como sistema de iconos ni colores neón fuera de la paleta cálida.
- **Don't** anidar tablas con borde exterior dentro de tarjetas ya bordeadas ni combinar borde `1px` con sombra difusa en superficies estáticas.
- **Don't** repetir el mismo título de vista en la barra superior y en el encabezado principal del módulo.
