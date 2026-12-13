# DESIGN.md — Clínica Dental Aura (Proyecto 1)

## 1. Dirección Visual
- **Tono:** Editorial Clinical Calm — precisión clínica cálida, limpia y sin clichés hospitalarios.
- **Referencias Hallmark:** Geometría concéntrica redondeada de **Dusk** y **Refract** (`--radius-card: 20px`, `--radius-inner: 12px`, `--radius-pill: 999px`) con calma cromática de **Coral**.
- **Modo:** `Persuade/Experience` en `/` | `Operate` sobrio en `/admin`.

## 2. Sistema de Tokens (`src/app/globals.css`)
- **Superficies:** `--surface-base: #F7F9F8` | `--surface-card: #FFFFFF` | `--surface-subtle: #EAF0EE`
- **Tinta:** `--ink-primary: #0E1F1C` | `--ink-secondary: #4B5E59` | `--border-hairline: rgba(14, 31, 28, 0.09)`
- **Marca (rebrand en 2 líneas):** `--brand-primary: #0D7A6F` | `--brand-primary-hover: #095F56` | `--brand-accent: #C97D45`
- **Vidrio (Dusk):** `--glass-bg: rgba(255, 255, 255, 0.80)` con borde superior iluminado (`inset 0 1px 0 rgba(255,255,255,0.7)`).

## 3. Tipografía y Reglas del Floor (Hallmark)
- **Display:** `Wix Madefor Display` (peso `600`, tracking `-0.028em`, `line-height: 1.05`, tipo oración, un solo peso y color).
- **Cuerpo:** `Wix Madefor Text` (`400/500`, `16px–17px`, `line-height: 1.55`).
- **Cifras:** `tabular-nums` obligatorio en tarifas USD/Bs., duraciones y horarios.
- **Prohibiciones estrictas:**
  - Cero palabras cursivas mezcladas dentro de titulares romanos.
  - Cero eyebrows en mayúsculas espaciadas (`tracked uppercase`).
  - Cero separadores con punto medio (`•`) en metadatos, cero puntos decorativos de estado, cero emojis como iconos de interfaz (usar `lucide-react`).
  - Cero tarjetas anidadas dentro de tarjetas.

## 4. Efectos, Movimiento y Rendimiento Móvil
- **Degradados y Navbar:** Degradados radiales suaves en CSS puro detrás del Hero (0 KB JS) y navbar flotante tipo píldora `.nav-glass`.
- **Tarjetas de Servicio (6 franjas alineadas):** Título estricto de 1 línea, descripción de 2 líneas, `SpotlightSurface` en verde clínico (`#0D7A6F`) + elevación `-2px`, y drawer `vaul` (`Ver qué incluye`) para desglose clínico sin romper alturas.
- **Pase Digital 3D (`GlassTiltCard`):** Inclinación 3D con resortes `Motion` y banda diagonal de reflejo de cristal (`blur(10px)`). Cero WebGL en el Hero.
- **Firma de Movimiento:** `Motion` (`layoutId` en moneda, categorías y pasos; `AnimatePresence` en bot/FAQs/grid; entrada Hero en `400ms`), `LenisSmoothScroll` solo en `/` escritorio, `active:scale-[0.97]`, `touch-action: manipulation` y soporte completo de `prefers-reduced-motion: reduce`.
