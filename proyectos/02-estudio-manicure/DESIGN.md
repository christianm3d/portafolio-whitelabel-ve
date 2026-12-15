# DESIGN.md — Atelier Nude Nails (Proyecto 2)

## 1. Dirección Visual (Luxury Editorial Magazine)
- **Personalidad propia en el portafolio:** Arquitectura **Editorial Magazine / Luxury Beauty Studio** (inspirada en *Olivia*, *N99°* y *The Nail Bar*), pensada para diferenciarse estructuralmente de la estética clínica limpia del Proyecto 1 y del mercado gastronómico del Proyecto 3.
- **Composición distintiva:**
  - **Header editorial centrado (`.editorial-header`):** enlaces numerados (`01 Catálogo`, `02 Cotizador`, `03 Estudio`) a la izquierda, wordmark serif `Atelier · Nude Nail Studio` centrado y botón circular silencioso de paletas (`40×40px`) + CTA `Reservar` a la derecha.
  - **Hero cinematográfico a pantalla ancha (`.hero-stage-shell`):** fotografía editorial de borde redondeado (`--radius-stage: 34px`), titular monumental en `Cormorant Garamond` y **ficha crema flotante estilo *N99°*** (`.n99-ticket`, `--radius-card: 28px`) con miniatura circular del set destacado, avatares apilados `+4`, cupos/BCV y botón oscuro `Apartar con $10`.
  - **Lookbook Bento asimétrico (`7/5` + `5/7`):** grilla editorial de 12 columnas con fotos redondeadas (`--radius-inner: 20px`), pestañas tipográficas con línea inferior animada (`layoutId`), botones circulares de corazón y `+` (envío directo al cotizador) y **dock flotante de favoritos** (`.n99-dock`). **Fotografía dinámica por paleta:** al cambiar entre `Rosa Antigua`, `Espresso` y `Salvia` se actualizan automáticamente la foto del Hero, las 4 tarjetas del Lookbook, las miniaturas del dock, el Drawer y la ficha del Cotizador (`public/themes/{rosa-antigua,espresso,salvia}/*.webp`).
  - **Moodboards de Pinterest (`02`):** 4 tableros curados sobre `band-cream-2` (*Clean & Oficina*, *French & Novias*, *Tonos Profundos*, *Nail Art Delicado*) con enlace directo a Pinterest y píldora táctil `Cotizar vibra →` (sin íconos cliché `Sparkles`).
  - **Cotizador con Ficha-Ticket *N99°* pegajosa (`sticky`), `EditorialSelect` e iconos dinámicos de uña (`03`):** formulario claro sobre `band-cream` con desplegables personalizados independientes del navegador (`EditorialSelect`), input opcional de referencia Pinterest/IG, `NailShapeIcon` SVG para **Cuadrada**, **Ovalada**, **Almendrada** y **Stiletto** sincronizados en vivo con **S / M / L**, y ficha-recibo derecha (`lg:sticky lg:top-24` por fuera de `GlassTiltCard`) que acompaña el scroll hasta el botón final.
  - **Tira editorial 9:16 de Instagram y TikTok (`04`):** 4 tarjetas verticales (`aspect-[9/16]`) sobre `band-espresso-2` con portadas WebP ligeras (cero embeds pesados), badges de plataforma/vistas, enlace al post real y acción directa `Cotizar →`.
- **Modo:** `Persuade/Experience`.

## 2. Sistema de 3 Paletas White-Label (`src/app/globals.css` + `src/lib/palette.ts`)
El selector circular del Navbar alterna en vivo vía `data-theme` (persistido en `localStorage`) entre 3 paletas editoriales con contraste WCAG AA verificado:

| Paleta | `data-theme` | Lienzo oscuro (`Hero` / `Lookbook`) | Acento luminoso | Bandas claras (`Cotizador` / `Estudio`) | Acento en claro |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Rosa Antigua** *(Default)* | `rosa-antigua` | `#2B1F22` / `#36282C` / `#433237` | `#DFC2C0` | `#F7F1F0` / `#EFE5E4` | `#8C535B` |
| **Espresso** | `espresso` (`:root`) | `#17120F` / `#201A15` / `#2A221C` | `#D6B994` | `#F5EFE6` / `#EDE4D8` | `#8C5238` |
| **Salvia** | `salvia` | `#262E29` / `#333E37` / `#404C44` | `#D1DCD0` | `#F3F4EF` / `#E7EBE4` | `#3D5245` |

- **Radios concéntricos orgánicos:** `--radius-stage: 34px`, `--radius-card: 28px`, `--radius-inner: 20px`, `--radius-pill: 9999px`.
- **Superficies de ficha:** `--color-ticket` + cabecera interior tintada `--color-ticket-head` + sombra suave `--shadow-ticket`.

## 3. Tipografía y Reglas del Floor
- **Display:** `Cormorant Garamond` (`400/500/600`, `--font-editorial-serif`, `text-wrap: balance`, titulares romanos con énfasis de color `--color-champagne`).
- **Cuerpo:** `Manrope` (`400/500/600`, `--font-editorial-sans`, `15px–17px`) + `tabular-nums` en tarifas, códigos y duraciones.
- **Restricciones verificadas (`sloplint` 0 FAIL / `impeccable` 0 P0–P1):** Cero eyebrows sobre `h1`/`h2` (numeración editorial `01`–`03` integrada en el titular), texto funcional `>= 11px`, `overflow-x: clip` en `html` y `body`, `scale(0.97)` en `:active`, cero `scale(0)`.

## 4. Movimiento e Interacción
- **Navbar y Popover:** Menú desplegable de paletas con `AnimatePresence` (`scale: 0.96 -> 1`), cierre automático al elegir, clic exterior o `Escape`.
- **Lookbook:** `SpotlightSurface` con `spotlightHex` dinámico por paleta (`#DFC2C0` / `#D6B994` / `#CBD5C8`), elevación `-3px` en tarjetas, `layoutId` en tabs de técnica y chips de estilo, y parallax GPU sutil (`±12px`) en escritorio (`>= 1024px`) solo con `>= 4` diseños.
- **Cotizador y Ficha 3D (`GlassTiltCard`):** Inclinación 3D con reflejo diagonal de cristal + iconos SVG reactivos (`NailShapeIcon`) que actualizan las siluetas de `S / M / L` al cambiar la forma de punta.
- **Accesibilidad:** `LenisSmoothScroll` solo en escritorio (pausado en drawers `vaul`) y respeto estricto a `prefers-reduced-motion: reduce`.
