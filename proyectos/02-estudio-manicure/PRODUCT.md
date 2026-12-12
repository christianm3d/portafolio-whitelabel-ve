# PRODUCT.md — Atelier Nude Nails (Proyecto 2)

## 1. Propósito y Audiencia
- **Producto:** Plantilla White-Label de Lookbook interactivo y cotizador ágil para estudios o manicuristas independientes en Venezuela.
- **Audiencia:** Clientas locales (móvil primero) que comparan diseños, quieren conocer el precio real con retiro/largos/extras y apartar su turno sin intercambiar decenas de mensajes.
- **Acción principal (Job):** Explorar diseños, personalizar largo/extras viendo el monto real (USD y Bs. BCV cuando esté disponible), y enviar la pre-reserva estructurada a WhatsApp.

## 2. Alcance Funcional (Nivel 2 — Sin Base de Datos)
- `src/config/site.config.ts` como fuente única de verdad (técnicas, catálogo `lookbook` con `includedAddonIds`, largos, extras, políticas de abono y Pago Móvil).
- Lookbook filtrable por técnica y estilo, Drawer móvil nativo (`vaul`), deep-links `?design=set-XX` dinámicos y favoritos en `localStorage` (hasta 3 diseños).
- Cotizador sin doble cobro: efectos incluidos en el diseño aparecen como `Incluido ($0)`, el recargo de largo usa diferencia positiva (`Math.max(0, surcharge[selected] - surcharge[lengthIncluded])`) y el abono se acota con `Math.min(deposit, total)`.
- Tarjeta de Pago Móvil con aviso obligatorio: *"Confirma primero disponibilidad por WhatsApp antes de transferir"*.
- Bot Web guiado con 4 flujos (Cotizar rápido, Traigo mi inspiración, Abono/Políticas, Ubicación).

## 3. Contenido Demostrativo
Todos los diseños, precios, datos bancarios y teléfonos en `src/config/site.config.ts` son **datos demostrativos** de portafolio.
