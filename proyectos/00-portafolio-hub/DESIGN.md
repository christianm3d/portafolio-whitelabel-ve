# DESIGN.md — Hub de Portafolio White-Label (Dusk + Refract)

## 1. Sistema Dual de Temas (`data-theme="dark"` | `data-theme="light"`)
- **Dusk Oscuro Editorial (Default):** Fondo slate profundo (`oklch(17.5% 0.014 268)`), vidrio ahumado con borde superior iluminado (`18px / 10px / 999px`) y señal periwinkle (`oklch(78% 0.10 274)`); hace resaltar las capturas luminosas de los 3 proyectos como piezas de galería.
- **Refract Claro de Galería:** Papel mineral claro (`oklch(97.2% 0.005 245)`), tinta azul-pizarra profunda y señal cobalto clínico WCAG AA (`oklch(45% 0.13 242)`).
- Ambos temas declaran 100% de sus colores en tokens CSS dentro de `:root` y `[data-theme="light"]`, con contraste WCAG AA verificado.

## 2. Tipografía y Reglas del Floor (Hallmark)
- `Wix Madefor Display` (`500`, tipo oración, tracking `-0.026em`) + `Wix Madefor Text` (`400–500`) + `tabular-nums`.
- Barra de navegación flotante `.nav-glass` (`999px`, `16px` de margen superior) compartida con los 3 proyectos demostrativos.
- Cero eyebrows en mayúsculas espaciadas, cero puntos decorativos, cero tarjetas anidadas, `:focus-visible` inmediato y soporte completo de `prefers-reduced-motion`.

## 3. Luz por Actos y Movimiento
- **Acto 1 (Hero) y Acto 3 (`#arquitectura`):** `MeshGradient` (`@paper-design/shaders-react`) con textura esmerilada (`grainMixer`), paleta fría zafiro/periwinkle (cero verde) y desplazamiento reactivo al cursor directo en GPU (`u_offsetX`/`u_offsetY`). Exclusivo del Hub.
- **Acto 2 (Proyectos):** `SpotlightSurface` con orbe difuso (`blur(72px)`) en el color de marca de cada nicho + píldoras deslizantes `Motion` (`layoutId`) + `LoopVideoPlayer` en loop continuo (solo botón Pantalla Completa).
- **Showreel:** `ShowreelTiltStage` con inclinación 3D sutil y banda diagonal de reflejo de cristal (`blur(10px)`).
- **Scroll:** `LenisSmoothScroll` activo solo en escritorio (`pointer: fine`) y pausado al abrir drawers `vaul`.
