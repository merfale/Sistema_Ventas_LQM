---
version: 1
slug: "public-index-html"
primary_target: "public/index.html"
related_targets: ["public/styles.css","public/script.js"]
---

# Surface Brief: Rediseño Destilado Panadería Miguelito (`public/index.html`)

- **Mode:** `operate`
- **Scope:** Rediseño exclusivamente visual de los 7 módulos originales (`#inicio`, `#productos`, `#ventas`, `#clientes`, `#inventario`, `#reportes`, `#configuracion`), 3 modales y ticket térmico 80mm, sin agregar módulos ni controles extra y eliminando descripciones obvias.
- **Audience & Job:** Operador de mostrador y administrador que requiere leer precios, stock, carrito y Kardex de inmediato en una interfaz serena, cálida y sin ruido textual.
- **Constraints:** Paleta obligatoria del usuario (`#F8BFB8`, `#D37F7F`, `#A1493F`, `#B5824B`, `#CC8F3F`), cero descripciones obvias, cero módulos extra, cero emojis, 100% de compatibilidad funcional.

## Direction contract

THESIS: Destilación luminosa y cálida sobre los 7 módulos exactos del sistema: eliminar todo subtítulo obvio y widget añadido para que la paleta orgánica fijada por el usuario (`#F8BFB8`, `#D37F7F`, `#A1493F`, `#B5824B`, `#CC8F3F`) y la tipografía limpia ordenen tablas, formularios y punto de venta con calma artesanal.

OWN-WORLD: Lienzo porcelana cálido (`#FAF6F4`), riel lateral en rubor lino (`#F5E9E6`) fileteado en `#E8D4CF`, pliegos blancos puros (`#FFFFFF`) con borde fino `#EAD9D5` sin sombras fantasma, tinta cacao-terracota (`#2A1816` primaria y `#6B4C48` secundaria), acento primario en terracota profundo `#A1493F`, matices secundarios en rosa empolvado `#D37F7F`, rosa pétalo `#F8BFB8`, caramelo `#B5824B` y ocre miel `#CC8F3F`, con iconos vectoriales finos de `1.75px` y cifras tabulares en `Chivo Mono`.

STORY: El usuario entra y reconoce al instante sus siete módulos habituales sin distracciones ni textos redundantes, operando ventas, catálogo e inventario en un entorno cálido, propio y libre de clichés de plantilla IA.

FIRST VIEWPORT: Riel lateral izquierdo sereno en `#F5E9E6` con marca `Miguelito` e iconos lineales para los 7 módulos; cabecera superior limpia y silenciosa con el título de la vista activa e identificador de usuario; área principal de `#inicio` con saludo conciso y las tres tarjetas de acceso directo (`Productos`, `Ventas`, `Inventario`) diferenciadas sutilmente con los acentos `#A1493F`, `#B5824B` y `#CC8F3F` y sus indicadores vivos en tipografía tabular.

FORM: Papelería Cálida de Obrador Destilada con Paleta Fijada por el Usuario (seed key `193969f6`, ajustada por dirección explícita del usuario).
- `raise: cassette-j-card` — importes `S/`, precios y saldos de Kardex alineados al margen derecho con numerales tabulares.
- `raise: zoo-gardens-guide-map` — planos limpios sin degradados decorativos ni sombras difusas bajo bordes.
- `raise: split-flap-concourse` — columnas estables con pastillas compactas de estado para stock e inactivos.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
