# DESIGN.md — Atelier Nude Nails (Proyecto 2)

## 1. Dirección Visual
- **Materiales Hallmark:** Geometría concéntrica de **Dusk / Refract** (`--radius-card: 20px`, `--radius-inner: 12px`, `--radius-pill: 999px`) + paleta calibrada en `oklch` de **Coral** (yeso cálido, tinta espresso, acento único terracota/arcilla `< 5%` y banda oscura opcional carbón cálido en el cotizador).
- **Modo:** `Persuade/Experience`.

## 2. Sistema de Tokens (`src/app/globals.css`)
- `--color-paper: oklch(96.8% 0.005 260)` | `--color-paper-2: oklch(93.8% 0.006 258)` | `--color-card: oklch(99.2% 0.003 260)`
- `--color-dark-band: oklch(19% 0.012 45)` | `--color-dark-ink: oklch(96% 0.006 70)`
- `--color-ink: oklch(21% 0.014 40)` | `--color-ink-2: oklch(34% 0.014 42)` | `--color-muted: oklch(50% 0.014 45)`
- `--color-accent: oklch(56% 0.145 28)` | `--color-accent-hi: oklch(49% 0.145 28)` | `--color-accent-ink: oklch(98.5% 0.004 70)`
- `--glass-surface: oklch(20% 0.012 45 / 0.62)` | `--glass-edge: inset 0 1px 0 oklch(100% 0 0 / 0.18), inset 0 0 0 1px oklch(100% 0 0 / 0.08)`

## 3. Tipografía y Reglas del Floor
- **Display:** `Wix Madefor Display` o `Funnel Display` (`500`, tracking `-0.025em`, tipo oración, un solo peso/color).
- **Cuerpo:** `Wix Madefor Text` o `Funnel Sans` (`16px–17px`) + `tabular-nums` en tarifas y tiempos.
- **Restricciones:** Cero eyebrows en mayúsculas espaciadas, cero palabras cursivas dentro de titulares romanos, cero emojis como iconos UI, cero tarjetas anidadas.

## 4. Movimiento y Efectos
- **Navbar y Lookbook:** Barra flotante tipo píldora `.nav-glass`, tarjetas uniformes con `SpotlightSurface` terracota (`#B85C3A`) + elevación `-2px`, y parallax sutil en columnas alternas (`±18px`) solo en escritorio (`>= 768px`) cuando el filtro activo muestre `>= 4` diseños.
- **Pase de Pre-Reserva 3D (`GlassTiltCard`):** Inclinación 3D con resortes `Motion` y banda diagonal de reflejo de cristal (`blur(10px)`).
- **Firma de Movimiento:** `Motion` (`layoutId` en Técnica/Estilo, `AnimatePresence` en grid y bot, entrada Hero `400ms`), `LenisSmoothScroll` solo en escritorio (pausado al abrir drawers `vaul`) y respeto total a `prefers-reduced-motion: reduce`.
