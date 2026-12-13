\# PROJECT.md — Proyecto 1: Clínica Odontológica (Clínica Dental Aura)



\## 1. Configuración Operativa

\- \*\*Nivel de Complejidad Activo:\*\* `Nivel 2` \*(Lógica pura testeada en `src/lib/`, sin DB ni Auth en esta fase)\*

\- \*\*Modo de Interfaz:\*\* `Persuade/Experience` \*(Landing comercial White-Label)\*

\- \*\*Tipo de Proyecto:\*\* Plantilla White-Label de Portafolio — Mercado Venezuela

- **Stack Local:** Next.js (App Router), TypeScript estricto, Tailwind CSS, Lucide Icons, `motion`, `lenis`, `vaul`, `react-day-picker`, `date-fns`, `react-hook-form`, `zod`, `ics`, `sonner`, Vitest (solo `src/lib/`).



\## 2. Identidad y Dirección Visual (White-Label)

\- \*\*Dirección de Arte:\*\* Editorial Clinical Calm (porcelana cálida, bordes `1px`, tipografía `Plus Jakarta Sans` + `Instrument Serif` cursiva para acentos + `tabular-nums` en precios/horarios).

\- \*\*Material / Tema Hallmark:\*\* Definir y aprobar en compuerta \*\*Hero-First\*\* antes de construir el resto de la página.

\- \*\*Tokens principales (`src/app/globals.css`):\*\*

&#x20; - `--surface-base`: `#F7F9F8` | `--surface-card`: `#FFFFFF` | `--surface-subtle`: `#EAF0EE`

&#x20; - `--ink-primary`: `#0E1F1C` | `--ink-secondary`: `#4B5E59`

&#x20; - `--brand-primary`: `#0D7A6F` | `--brand-accent`: `#C97D45`

- **Efectos y firma compartida (cero WebGL en Hero):**
  - Navbar flotante `.nav-glass` y degradados radiales CSS puros en el fondo del Hero.
  - Coreografía de entrada Hero (`400ms`), resortes `Motion` (`layoutId`) en moneda `USD/Bs.`, filtros y pasos del agendador, y `AnimatePresence` en catálogo/FAQs/bot.
  - `SpotlightSurface` verde clínico (`#0D7A6F`) + elevación sutil (`-2px`) en tarjetas de servicio alineadas en 6 franjas fijas (título de 1 línea, descripción de 2 líneas, `Ver qué incluye` con drawer `vaul`).
  - `GlassTiltCard` con reflejo diagonal de cristal en el **Pase Digital de Cita** 3D.
  - `LenisSmoothScroll` en escritorio (`pointer: fine`), desactivado al abrir drawer y excluido de `/admin`.



\## 3. Alcance del MVP Actual (Nivel 2)

\- \*\*Archivo único White-Label:\*\* `src/config/site.config.ts` (marca, COV, ubicación/referencia, Waze/Maps, horarios `America/Caracas`, servicios, equipo, pagos, preguntas del bot).

\- \*\*Agendador en 3 pasos con Patrón Adapter (`src/lib/booking/`):\*\*

&#x20; - Implementación activa: `DemoBookingProvider` (bloques libres dinámicos + persistencia en `localStorage` + vista `/admin` en modo demo para probar recordatorios 1-clic sin pausas de Supabase).

&#x20; - Salida de cita: Pase Digital 3D CSS + descarga `.ics` (alarmas 24h y 2h) + enlace a Google Calendar + resumen `wa.me` + tarjeta de Pago Móvil con copiado 1-clic.

\- \*\*Bot Web Guiado (State Machine):\*\* Lee `site.config.ts`, detecta horario local y ofrece 4 flujos (Agendar, Triage de Urgencia `\[URGENCIA]`, Precios/Pago Móvil y Ubicación) con trazabilidad `\[Ref: Web-Bot]`.

\- \*\*Conversor USD / Bs. BCV:\*\* Route Handler `/api/bcv-rate` con `revalidate: 3600`; si falla, ocultar monto en Bs. y mostrar aviso de verificación (nunca usar tasa fija desactualizada).

\- \*\*Cobertura Vitest (`src/lib/` únicamente):\*\*

&#x20; - `src/lib/whatsapp.ts` (formato, codificación y regex móvil VE con `0412/0414/0416/0422/0424/0426`).

&#x20; - `src/lib/pricing.ts` (conversión USD/Bs, fallback seguro y cuotas propias vs. Cashea).

&#x20; - `src/lib/availability.ts` (cálculo de cupos en `America/Caracas` y choques de horario).

&#x20; - `src/lib/ics.ts` (generación válida de evento de calendario).

\- \*\*Disparadores de Escalado a Nivel 3 (fuera de alcance en demo):\*\*

&#x20; - Activar `SupabaseBookingProvider`, autenticación real en `/admin`, envío real con Resend o automatización de recordatorios con WhatsApp Cloud API / Upstash QStash.



\## 4. Checklist de Adaptación a Cliente Real (< 45 min)

\- \[ ] Actualizar datos comerciales, registro COV, dirección/referencia y horarios en `src/config/site.config.ts`.

\- \[ ] Actualizar número de WhatsApp destino, datos de Pago Móvil y catálogo de servicios/precios.

\- \[ ] Cambiar `--brand-primary` y `--brand-accent` en `src/app/globals.css`.

\- \[ ] Reemplazar fotos del equipo y casos antes/después en `public/images/`.

\- \[ ] Si el cliente contrata backend real, escalar a `Nivel 3` y conectar `SupabaseBookingProvider`.

