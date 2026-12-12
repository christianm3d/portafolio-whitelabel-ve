# PROJECT.md — Hub de Portafolio White-Label (Estudio Web Modular)

## 1. Configuración Operativa
- **Nivel de Complejidad Activo:** `Nivel 2` *(Sin DB ni Auth; configuración White-Label neutral + Vitest en `src/lib/`)*
- **Modo de Interfaz:** `Persuade/Experience` con selector de tema dual **Dusk Oscuro Editorial ↔ Refract Claro de Galería**
- **Tipo de Proyecto:** Portada / Hub de Portafolio con enlaces a las 3 demos en vivo, capturas reales multi-pantalla y videos HyperFrames.
- **Stack Local:** Next.js (App Router), TypeScript estricto, Tailwind CSS, Lucide Icons, `vaul`, `sonner`, Vitest (`src/lib/`), HyperFrames (`public/videos/`).

## 2. Identidad y Dirección Visual (White-Label Neutral)
- **Marca actual:** Neutral (`Estudio Web Modular`), 100% desacoplada en `src/config/site.config.ts` para insertar marca personal en minutos.
- **Tema Dual (`data-theme="dark"` por defecto | `data-theme="light"`):**
  - **Dusk Oscuro Editorial:** Slate profundo (`oklch(17.5% 0.014 268)`), vidrio ahumado con borde superior iluminado (`18px / 10px / 999px`) y señal periwinkle/apricot.
  - **Refract Claro de Galería:** Papel mineral claro (`oklch(97.2% 0.005 245)`), tinta azul-pizarra profunda y bordes limpios `1px`.
- **Tipografía:** `Wix Madefor Display` + `Wix Madefor Text` + `tabular-nums`.
- **Compuerta Obligatoria:** Aprobar el **Hero aislado** en ambos temas (*Dusk* y *Refract*) antes de construir el resto de la portada.

## 3. Alcance del MVP
- **Showreel maestro (15s)** + **3 clips individuales (8s)** renderizados con HyperFrames a partir de capturas reales de `localhost:3011..3013`.
- **Vitrina multi-pantalla interactiva** por proyecto (tabs Desktop + `/admin` + `/pedido` + `/despacho` + Móvil) con capturas reales y reproductor modal/drawer de clips.
- **Demo interactiva de rebranding White-Label en vivo** (muestra cómo cambian tokens CSS + `site.config.ts` + plantilla WhatsApp por rubro).
- **Bot Web de cotización** conectado a `site.config.ts` (genera resumen hacia WhatsApp).
- **URLs configurables por `.env`** (`NEXT_PUBLIC_CLINIC_URL`, `NEXT_PUBLIC_MANICURE_URL`, `NEXT_PUBLIC_BUTCHER_URL`) con fallback local a `http://localhost:3011..3013`.
