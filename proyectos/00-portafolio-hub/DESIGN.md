# DESIGN.md — Hub de Portafolio White-Label (Dusk + Refract)

## 1. Sistema Dual de Temas (`data-theme="dark"` | `data-theme="light"`)
- **Dusk Oscuro Editorial (Default):** Fondo slate profundo (`oklch(17.5% 0.014 268)`), vidrio ahumado con borde superior iluminado (`18px / 10px / 999px`) y señal periwinkle/apricot; hace resaltar las capturas luminosas de los 3 proyectos como piezas de galería.
- **Refract Claro de Galería:** Papel mineral claro (`oklch(97.2% 0.005 245)`), tinta azul-pizarra profunda y señal cobalto clínico WCAG AA.
- Ambos temas declaran 100% de sus colores en tokens CSS dentro de `:root` y `[data-theme="light"]`, con contraste WCAG AA verificado.

## 2. Tipografía y Reglas del Floor (Hallmark)
- `Wix Madefor Display` (`500–600`, tipo oración, tracking `-0.026em`) + `Wix Madefor Text` (`400–500`) + `tabular-nums`.
- Cero eyebrows en mayúsculas espaciadas, cero puntos decorativos, cero tarjetas anidadas, `:focus-visible` inmediato y soporte completo de `prefers-reduced-motion`.
