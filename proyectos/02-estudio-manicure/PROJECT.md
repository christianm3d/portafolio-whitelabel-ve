\# PROJECT.md — Proyecto 2: Estudio de Manicuristas (Atelier Nude Nails)



\## 1. Configuración Operativa

\- \*\*Nivel de Complejidad Activo:\*\* `Nivel 2` \*(Lógica pura testeada en `src/lib/`, sin DB ni Auth en esta fase)\*

\- \*\*Modo de Interfaz:\*\* `Persuade/Experience` \*(Lookbook interactivo + Cotizador White-Label)\*

\- \*\*Tipo de Proyecto:\*\* Plantilla White-Label de Portafolio — Mercado Venezuela

- **Stack Local:** Next.js (App Router), TypeScript estricto, Tailwind CSS, Lucide Icons, `vaul`, `motion`, `lenis`, `react-hook-form`, `zod`, `sonner`, Vitest (solo `src/lib/`).



\## 2. Identidad y Dirección Visual (White-Label)

- **Materiales / Referencia Hallmark:** Geometría concéntrica de **Dusk / Refract** (`20px` cards, `12px` inner, `999px` pills) + navbar flotante `.nav-glass` + color calibrado `oklch` de **Coral** (yeso cálido, tinta espresso, señal única terracota/arcilla `< 5%` y banda oscura carbón cálido en el cotizador).

\- \*\*Tipografía:\*\* `Wix Madefor Display` o `Funnel Display` (peso `500`, tipo oración, un solo peso/color, sin eyebrows ni puntos decorativos) + cuerpo `Wix Madefor Text` / `Funnel Sans` + `tabular-nums`.

\- \*\*Compuerta Obligatoria:\*\* Aprobar el \*\*Hero aislado\*\* en render real (\*Hero-First\*) antes de construir el resto de las secciones.

- **Efectos y firma compartida (cero WebGL):**
  - Navbar flotante `.nav-glass`, chip de disponibilidad y panel del Bot Web.
  - Degradado radial CSS puro en Hero + scrim inferior en fotos.
  - `SpotlightSurface` terracota (`#B85C3A`) + elevación `-2px` en tarjetas del Lookbook alineadas (título 1 línea, descripción 2 líneas, `Detalle >`), más parallax editorial (`±18px`) cuando muestran `>= 4` diseños.
  - `Motion` (`layoutId` en filtros de Técnica/Estilo, `AnimatePresence` en grid y bot, entrada Hero `400ms`), `LenisSmoothScroll` en escritorio y `GlassTiltCard` con reflejo diagonal de cristal en el **Pase de Pre-Reserva**.



\## 3. Alcance del MVP Actual (Nivel 2)

\- \*\*Archivo único White-Label:\*\* `src/config/site.config.ts` (marca, `siteUrl`, horarios/turnos `America/Caracas`, políticas de abono/tolerancia, Pago Móvil, técnicas, largos, extras y catálogo `lookbook` con `includedAddonIds`).

\- \*\*Lookbook + Favoritos (`localStorage`):\*\* Filtros combinables por Técnica y Estilo, Bottom Sheet nativo (`vaul`) en móvil, deep-link `?design=set-XX` y lista de hasta 3 diseños favoritos sin registro.

\- \*\*Cotizador + Pre-Reserva en 3 pasos:\*\* Selección de diseño/técnica, guía visual de largos (`S/M/L`) y formas, cálculo en vivo de total (USD y Bs. BCV seguro vía `/api/bcv-rate`), tiempo real en silla y abono; tarjeta de Pago Móvil 1-clic con aviso previo de confirmación de cupo por WhatsApp.

\- \*\*Bot Web Guiado (State Machine):\*\* 4 intenciones (Cotizar rápido, \*"Traigo foto de Pinterest/IG"\*, Abono/Políticas, Ubicación/Maps/Waze) con atribución `\[Ref: Web-Bot]`, `\[Ref: Web-Lookbook]` y `\[Ref: Web-Favoritos]`.

\- \*\*Cobertura Vitest (`src/lib/` únicamente):\*\*

&#x20; - `src/lib/pricing.ts` (cálculo sin doble cobro de `lengthIncluded` ni `includedAddonIds`, tope de abono, conversión BCV con fallback seguro).

&#x20; - `src/lib/duration.ts` (suma real de minutos sin duplicar extras incluidos y formateo `2 h 15 min`).

&#x20; - `src/lib/whatsapp.ts` (deep-link dinámico, pluralización de favoritos, regex móvil VE con `0412/0414/0416/0422/0424/0426` y codificación `wa.me`).

\- \*\*Disparadores de Escalado a Nivel 3 (fuera de alcance en demo):\*\*

&#x20; - Estudio con múltiples manicuristas y estaciones que requiera calendario real persistente (`BookingProvider` + Supabase + panel `/admin`).



\## 4. Checklist de Adaptación a Cliente Real (< 30 min)

\- \[ ] Actualizar marca, `siteUrl`, ubicación/referencia, horarios, WhatsApp y Pago Móvil en `src/config/site.config.ts`.

\- \[ ] Reemplazar fotos del Lookbook en `public/lookbook/` (`.webp`/`.avif`) y ajustar códigos/precios.

\- \[ ] Ajustar `--color-accent`, `--color-paper` y `--color-dark-band` en `src/app/globals.css`.

\- \[ ] Verificar si la clienta trabaja en estudio o a domicilio (`homeServiceAvailable`).

