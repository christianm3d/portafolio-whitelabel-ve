# PROJECT.md — Proyecto 3: Carnicería y Charcutería (Corte Noble)

## 1. Configuración Operativa
- **Nivel de Complejidad Activo:** `Nivel 2` *(Lógica pura testeada en `src/lib/`, sin DB ni Auth en esta fase)*
- **Modo de Interfaz:** `Persuade/Experience` en `/` y `/pedido/[code]` | `Operate` *(App Screen)* en `/despacho`
- **Tipo de Proyecto:** Plantilla White-Label de Portafolio — Mercado Venezuela
- **Stack Local:** Next.js (App Router), TypeScript estricto, Tailwind CSS, Lucide Icons, `vaul`, `motion`, `lenis`, `react-hook-form`, `zod`, `sonner`, Vitest (solo `src/lib/`).

## 2. Identidad y Dirección Visual (White-Label)
- **Materiales / Referencia Hallmark:** Geometría redondeada de **Dusk / Refract** (`18px` cards, `10px` controles internos, `999px` pills) + navbar flotante `.nav-glass` + papel mineral de carnicero (**Coral**) + legibilidad tabular en vista Lista rápida (**Sport**).
- **Paleta (`src/app/globals.css`):** Superficie alabastro/papel cálido, tinta carbón cálido, acento único principal granate artesanal (`oklch(45% 0.165 24)`, `< 5%`) y verde salvia oscuro (`oklch(47% 0.10 150)`) reservado solo a estados completados en el seguimiento.
- **Tipografía:** `Wix Madefor Display` (peso `500–600`, tipo oración, sin eyebrows ni puntos decorativos) + `Wix Madefor Text` + `tabular-nums` en todos los precios, pesos y códigos de orden.
- **Compuerta Obligatoria:** Aprobar el **Hero aislado** en render real (*Hero-First*) antes de construir el resto de las secciones. En `/despacho` aplicar estrictamente reglas de *App Screens* (cromo neutro, sin tarjetas anidadas).
- **Efectos y firma compartida (cero WebGL):**
  - Navbar flotante `.nav-glass`, chip sobre foto Hero y panel del Bot Web.
  - `SpotlightSurface` burdeos (`#A63232`) + elevación `-2px` en tarjetas de productos alineadas (título 1 línea, descripción 2 líneas, fila de cortes disponibles).
  - `Motion` (`layoutId` en `USD/Bs.`, `Tarjetas/Lista rápida`, categorías y `Por gramos/Por monto ($)`; `AnimatePresence` en grid y bot; entrada Hero `400ms`).
  - `LenisSmoothScroll` solo en `/` escritorio (pausado al abrir drawers `vaul`, excluido de `/despacho`).
  - `GlassTiltCard` con reflejo diagonal de cristal en la **Boleta Digital de Seguimiento** (`/pedido/[code]`).

## 3. Alcance del MVP Actual (Nivel 2)
- **Archivo único White-Label:** `src/config/site.config.ts` (marca, `siteUrl`, horarios `America/Caracas`, zonas/tarifas de delivery incluyendo `feeUsd: null`, Pago Móvil y catálogo de productos con `saleMode`, `weightOptionsGrams`, `cutOptions` e `inStock`).
- **Catálogo + Carrito Dual (`vaul`):** Buscador instantáneo, filtros por rubro, toggle vista Tarjetas / Lista rápida, selector por peso (`150g/250g/500g/1kg`) o por presupuesto (`$`), preferencia de corte y aviso de tolerancia de balanza (±5%).
- **Seguimiento y Despacho con Patrón Adapter (`src/lib/orders/`):**
  - Implementación activa: `DemoOrderProvider` (`localStorage` + sincronización en vivo entre pestañas vía `BroadcastChannel` / `storage` + 2 órdenes demo precargadas).
  - `/pedido/[code]`: Seguimiento de 4 pasos adaptado a `pickup` o `delivery`.
  - `/despacho`: Cola operativa (modo `Operate`) para avanzar estados, registrar peso/monto final de balanza, enviar alertas 1-clic a WhatsApp y copiar la **Lista del Día formateada para Estados de WhatsApp** (excluyendo `inStock: false`).
- **Conversor USD / Bs. BCV seguro:** Route Handler `/api/bcv-rate` (`revalidate: 3600`), sin tasa fija de respaldo.
- **Cobertura Vitest (`src/lib/` únicamente):**
  - `src/lib/pricing.ts` (aritmética en centavos enteros, fracciones de peso, modo por monto `$` con mínimo `$1` y redondeo a `5g/10g`, manejo de `deliveryFeeUsd: null` sin coaccionar a `0`, conversión BCV nullable).
  - `src/lib/order-state.ts` (transiciones válidas separando `pickup` vs. `delivery` y generador de códigos `CAR-XXXX`).
  - `src/lib/whatsapp.ts` (comanda de cortes, alertas de despacho con monto verificado + Bs. BCV opcional, lista diaria filtrando `inStock: true`, URL dinámica y regex móvil VE con `0412/0414/0416/0422/0424/0426`).
- **Disparadores de Escalado a Nivel 3 (fuera de alcance en demo):**
  - Conectar `SupabaseOrderProvider` (Postgres + Supabase Realtime entre tablet del local y móvil del cliente + Auth/RLS en `/despacho`).

## 4. Checklist de Adaptación a Cliente Real (< 30 min)
- [ ] Actualizar datos comerciales, `siteUrl`, zonas de delivery, Pago Móvil y horarios en `src/config/site.config.ts`.
- [ ] Actualizar catálogo de cortes, precios por kilo, disponibilidad (`inStock`) y combos en `src/config/site.config.ts`.
- [ ] Sustituir fotos de cortes/combos en `public/products/` (`.webp`/`.avif`).
- [ ] Ajustar `--color-accent` y superficies en `src/app/globals.css`.
- [ ] Si el cliente requiere seguimiento multi-dispositivo real, escalar a `Nivel 3` y activar `SupabaseOrderProvider`.