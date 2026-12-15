# PROJECT.md — Proyecto 2: Estudio de Manicuristas (Atelier Nude Nails)

## 1. Configuración Operativa
- **Nivel de Complejidad Activo:** `Nivel 2` *(Lógica pura testeada en `src/lib/`, sin DB ni Auth en esta fase)*
- **Modo de Interfaz:** `Persuade/Experience` *(Editorial Magazine + Lookbook Bento + Cotizador White-Label)*
- **Tipo de Proyecto:** Plantilla White-Label de Portafolio — Mercado Venezuela
- **Stack Local:** Next.js (App Router), TypeScript estricto, Tailwind CSS, Lucide Icons, `vaul`, `motion`, `lenis`, `react-hook-form`, `zod`, `sonner`, Vitest (solo `src/lib/`).

## 2. Identidad y Dirección Visual (White-Label)
- **Lenguaje de diseño:** **Luxury Editorial Magazine** con curvas orgánicas generosas (`34px` escenario Hero, `28px` fichas/tarjetas, `20px` módulos internos, `9999px` pills), encabezado centrado (`Atelier · Nude Nail Studio`) y selector circular discreto de **3 paletas editoriales en vivo** (`Rosa Antigua` por defecto, `Espresso` y `Salvia`) gestionadas en `src/lib/palette.ts` + `src/app/globals.css`.
- **Tipografía:** `Cormorant Garamond` (`400/500/600`) para display editorial y wordmark + `Manrope` (`400/500/600`) para cuerpo/UI + `tabular-nums`.
- **Efectos y micro-interacciones (cero WebGL):**
  - Hero cinematográfico full-bleed redondeado con ficha crema flotante estilo *N99°* (miniatura circular del set destacado, cupos abiertos, tasa BCV y CTA directo).
  - Lookbook en **grilla bento asimétrica (`7/5` + `5/7`)** con `SpotlightSurface` dinámico por paleta, botones circulares de corazón y `+` (selección rápida al cotizador), tabs tipográficos con `layoutId`, parallax GPU (`±12px` con `>= 4` diseños) y **dock flotante de favoritos** con avatares circulares.
  - Cotizador sobre banda crema con **ficha-recibo *N99°*** (`GlassTiltCard` con inclinación 3D y reflejo diagonal) e **iconos SVG personalizados (`NailShapeIcon`)** para **Cuadrada**, **Ovalada**, **Almendrada** y **Stiletto** sincronizados en vivo con los largos **S / M / L**.
  - `LenisSmoothScroll` en escritorio (pausado al abrir drawers `vaul`) y respeto total a `prefers-reduced-motion`.

## 3. Alcance del MVP Actual (Nivel 2)
- **Archivo único White-Label:** `src/config/site.config.ts` (marca, `siteUrl`, `heroImagesByPalette`, horarios/turnos `America/Caracas`, políticas de abono/tolerancia, Pago Móvil, técnicas, formas `cuadrada | ovalada | almendrada | stiletto`, largos `S/M/L`, extras, catálogo `lookbook` con `themeVariants` e `includedAddonIds`, `pinterestMoodboards` y `socialPosts` 9:16).
- **Lookbook + Fotografía dinámica por paleta + Favoritos (`localStorage`):** Filtros combinables por Técnica y Estilo, cambio simultáneo de paleta y fotos (`Rosa Antigua`, `Espresso`, `Salvia`), Bottom Sheet nativo (`vaul`), deep-link `?design=set-XX`, botón `+` directo al cotizador y dock visual de favoritos hacia WhatsApp.
- **Moodboards de Pinterest (`02`) + Tira 9:16 Instagram/TikTok (`04`):** 4 tableros curados con botón táctil `Cotizar vibra →` y 4 publicaciones verticales ultraligeras (`aspect-[9/16]`, sin embeds externos) que devuelven tráfico a redes y precargan diseños en el cotizador.
- **Cotizador + Pre-Reserva en 4 pasos (`03`):** Selección de diseño/técnica, guía visual SVG interactiva de largos (`S/M/L`) y 4 formas de punta, selectores personalizados independientes del navegador (`EditorialSelect` para día y turno), campo opcional de enlace de referencia (Pinterest/IG), cálculo en vivo USD/Bs. BCV seguro vía `/api/bcv-rate`, ficha-recibo `sticky` en escritorio con Pago Móvil 1-clic y aviso previo de confirmación por WhatsApp.
- **Bot Web Guiado (State Machine):** 4 intenciones (Cotizar rápido, *"Traigo foto de Pinterest/IG"*, Abono/Políticas, Ubicación/Maps/Waze) con atribución `[Ref: Web-Bot]`, `[Ref: Web-Lookbook]` y `[Ref: Web-Favoritos]`.
- **Cobertura Vitest (`src/lib/` únicamente — 11/11 tests):**
  - `src/lib/pricing.ts` (cálculo sin doble cobro de `lengthIncluded` ni `includedAddonIds`, tope de abono, conversión BCV con fallback seguro).
  - `src/lib/duration.ts` (suma real de minutos sin duplicar extras incluidos y formateo `2 h 15 min`).
  - `src/lib/whatsapp.ts` (deep-link dinámico, enlace externo opcional de Pinterest/IG, pluralización de favoritos, regex móvil VE con `0412/0414/0416/0422/0424/0426` y codificación `wa.me`).
- **Disparadores de Escalado a Nivel 3 (fuera de alcance en demo):**
  - Estudio con múltiples manicuristas y estaciones que requiera calendario real persistente (`BookingProvider` + Supabase + panel `/admin`).

## 4. Checklist de Adaptación a Cliente Real (< 30 min)
- [ ] Actualizar marca, `siteUrl`, ubicación/referencia, horarios, WhatsApp y Pago Móvil en `src/config/site.config.ts`.
- [ ] Reemplazar fotos del Lookbook en `public/lookbook/` (`.webp`/`.avif`) y ajustar códigos/precios.
- [ ] Elegir la paleta por defecto (`DEFAULT_PALETTE` en `src/lib/palette.ts`) o personalizar los tokens de `src/app/globals.css`.
- [ ] Verificar si la clienta trabaja en estudio o a domicilio (`homeServiceAvailable`).
