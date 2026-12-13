# DESIGN.md — Corte Noble Carnicería & Charcutería (Proyecto 3)

## 1. Dirección Visual
- **Materiales Hallmark:** Geometría redondeada de **Dusk / Refract** (`--radius-card: 18px`, `--radius-inner: 10px`, `--radius-pill: 999px`) + papel cálido de carnicero (**Coral**) + legibilidad tabular en vista Lista rápida (**Sport**).
- **Modo:** `Persuade/Experience` en `/` y `/pedido/[code]` | `Operate` *(App Screen)* en `/despacho`.

## 2. Sistema de Tokens (`src/app/globals.css`)
- `--color-paper: oklch(97.4% 0.007 65)` | `--color-paper-2: oklch(94.6% 0.009 62)` | `--color-card: oklch(99.5% 0.003 70)`
- `--color-ink: oklch(19.5% 0.012 42)` | `--color-ink-2: oklch(34% 0.012 45)` | `--color-muted: oklch(49% 0.012 48)` | `--color-rule: oklch(87.5% 0.009 60)`
- `--color-accent: oklch(45% 0.165 24)` | `--color-accent-hi: oklch(39% 0.165 24)` | `--color-accent-ink: oklch(98.5% 0.004 70)`
- `--color-ready: oklch(47% 0.10 150)` *(reservado exclusivamente a estados completados del seguimiento)*
- `--glass-surface: oklch(19% 0.012 42 / 0.66)` | `--glass-edge: inset 0 1px 0 oklch(100% 0 0 / 0.16), inset 0 0 0 1px oklch(100% 0 0 / 0.08)`

## 3. Tipografía y Reglas del Floor
- **Display:** `Wix Madefor Display` (`500–600`, tipo oración, tracking `-0.025em`).
- **Cuerpo:** `Wix Madefor Text` (`16px`) + `tabular-nums` en precios por kilo, gramos, totales y códigos de orden.
- **App Screen (`/despacho`):** Cromo neutro, color limitado a estados operativos y cero tarjetas anidadas.

## 4. Efectos y Movimiento
- **Navbar y Tarjetas:** Barra flotante tipo píldora `.nav-glass` en `/`, tarjetas de cortes alineadas con `SpotlightSurface` burdeos (`#A63232`) + elevación `-2px`.
- **Boleta Digital 3D (`GlassTiltCard`):** Inclinación 3D con resortes `Motion` y banda diagonal de reflejo de cristal (`blur(10px)`) en `/pedido/[code]`.
- **Firma de Movimiento:** `Motion` (`layoutId` en moneda, vista, categorías y gramos/monto; `AnimatePresence` en grid y bot; entrada Hero `400ms`), `LenisSmoothScroll` solo en `/` escritorio (excluido en `/despacho`) y respeto total a `prefers-reduced-motion: reduce`.
