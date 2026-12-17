---
version: alpha
name: ByteMarket
description: Tienda online curada de tecnología, moda, calzado y relojería, para compradores que quieren una experiencia con la textura de una concept store, no de un panel de software.
colors:
  ground: "#F7F5F0"
  surface: "#EFECE4"
  surface-deep: "#E7E3D7"
  ink: "#141413"
  ink-soft: "#4A4842"
  ink-mute: "#6E6B61"
  signal: "#D9381E"
  signal-deep: "#B22C15"
  cobalt: "#1D4ED8"
typography:
  display:
    fontFamily: Archivo Black
    fontSize: 3.5rem
    fontWeight: 400
    letterSpacing: -0.02em
  body:
    fontFamily: DM Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: 2px
  md: 4px
spacing:
  sm: 8px
  md: 16px
  lg: 40px
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ground}"
    rounded: "{rounded.sm}"
    padding: 14px 24px
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    border: "1.5px solid {colors.ink}"
    rounded: "{rounded.sm}"
    padding: 14px 24px
  card:
    backgroundColor: "{colors.ground}"
    border: "1.5px solid {colors.ink}"
    rounded: "{rounded.sm}"
---

## Overview

ByteMarket vende tecnología, ropa, calzado (tenis) y relojes, además de accesorios, a compradores de catálogo variado. La tienda debe sentirse como una concept store curada: papel cálido, tinta nítida, precios claros y los productos como protagonistas.

La dirección sale del propio oficio del catálogo impreso —la imprenta— no de una plantilla de SaaS. Los materiales de referencia son el papel de catálogo, la tinta negra de un marco nítido, el rojo bermellón de un sello de precio y el azul cobalto de un sello editorial. Todo se apoya en bordes rectos, sombra dura desplazada (efecto de impresión) y jerarquía tipográfica, sin degradados ni brillos.

## Colors

- **Ground (#F7F5F0):** papel editorial cálido; superficie dominante de toda la tienda.
- **Surface (#EFECE4):** papel hueso para paneles secundarios, barras y fichas.
- **Ink (#141413):** texto y marcos; contraste ≈ 15:1 sobre el papel.
- **Ink-soft (#4A4842):** texto secundario, ≈ 8:1 sobre el papel.
- **Ink-mute (#6E6B61):** metadatos y ayudas, ≈ 4.8:1 sobre el papel.
- **Signal (#D9381E):** rojo bermellón; un solo trabajo: CTAs principales, precio destacado y sello de oferta.
- **Signal-deep (#B22C15):** variante del rojo para texto pequeño sobre papel (AA).
- **Cobalt (#1D4ED8):** acento secundario puntual para enlaces y foco; nunca compite con el rojo.

## Typography

- **Archivo Black** (display): titulares, nombre de producto, masthead del logo. Se usa con normalidad de caja (title case); las mayúsculas se reservan a los *kickers*.
- **DM Sans** (body): lectura, fichas técnicas, formularios, tablas y botones. Pesos 400/500/700.
- Los *kickers* (etiquetas de categoría) son DM Sans 700, 0.72rem, tracking 0.16em, mayúsculas y color rojo profundo.
- No hay una segunda familia decorativa: el contraste lo da el peso, no la cantidad de fuentes.

## Layout

Contenedor máximo 1200px. La idea estructural es el **catálogo de imprenta**: cabecera editorial asimétrica (texto a la izquierda, producto destacado enmarcado a la derecha) y una cuadrícula de productos en formato cuadrado que se adapta de 4 a 1 columnas. Cada página reutiliza la misma barra superior y el mismo pie.

## Elevation & Depth

No hay elevación difusa. La profundidad es impresa: borde de tinta y sombra dura desplazada (`4px 4px 0` para piezas destacadas, `2px 2px 0` para tarjetas). Las superficies no flotan; se posan.

## Shapes

Radios casi rectos: `2px` por defecto, `4px` en contenedores amplios. Las imágenes y tarjetas de producto usan `2px` o ninguno. Nada de `rounded-2xl`.

## Components

- **Navbar:** fondo papel, regla inferior de 2px de tinta, logo en Archivo Black, enlaces en DM Sans, iconos `lucide-react`.
- **Footer:** regla superior de tinta, kicker de marca y aviso legal.
- **Botones:** primario rojo con texto papel; secundario transparente con borde de tinta. Sin mayúsculas forzadas.
- **Tarjeta de catálogo:** imagen cuadrada `1/1`, borde 1.5px, kicker de categoría, nombre, precio en COP en rojo y acción de agregar.
- **Aviso (toast):** banda de tinta con texto papel, `aria-live="polite"`.

## Do's and Don'ts

- Do reutilizar estos tokens, la navbar y el pie en todas las páginas, sin cambios.
- Do añadir un token aquí antes de usarlo en una página; nunca inventar un valor suelto.
- Don't change: el nombre ByteMarket y el flujo de pago firmado con Wompi.
- Don't use: la paleta GitHub Dark (`#0d1117`/`#161b22`/`#58a6ff`), el teal `#2dd4bf`, degradados teal-azul, brillos difuminados, Inter/Poppins/Montserrat, emojis como iconos, `text-transform: uppercase` uniforme.
