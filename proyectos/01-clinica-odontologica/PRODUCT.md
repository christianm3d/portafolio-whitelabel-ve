# PRODUCT.md — Clínica Dental Aura (Proyecto 1)

## 1. Propósito y Audiencia
- **Producto:** Plantilla White-Label comercial para pequeñas clínicas odontológicas en Venezuela.
- **Audiencia:** Pacientes locales (móvil primero, conexión 4G) que buscan conocer precios claros en USD/Bs., verificar credenciales médicas (COV) y apartar cita sin perder tiempo en chats largos.
- **Acción principal (Job):** Agendar una consulta o tratamiento en 3 pasos, con confirmación inmediata (Pase Digital + `.ics` + puente a WhatsApp) y triage rápido para urgencias.

## 2. Propuesta de Valor (White-Label)
- **Para el paciente:** Transparencia total de tarifas (USD + tasa BCV oficial cuando esté disponible), duración real, opciones de financiamiento (cuotas propias vs. Cashea) y confirmación sin registros.
- **Para la clínica:** Cero doble reserva en demo (`DemoBookingProvider`), pre-calificación estructurada en WhatsApp con trazabilidad (`[Ref: Web-Agendador]`, `[Ref: Web-Urgencia]`, `[Ref: Web-Bot]`) y vista `/admin` para enviar recordatorios anti-ausentismo en 1 clic.

## 3. Alcance Funcional (Nivel 2)
- `src/config/site.config.ts` como única fuente de verdad del negocio.
- Conversor dual USD / Bs. BCV vía `/api/bcv-rate` (sin tasa fija numérica de respaldo; si falla, oculta Bs. y muestra aviso de verificación).
- Agendador de 3 pasos sobre interfaz `BookingProvider` (`DemoBookingProvider` activo en `localStorage` + `America/Caracas`).
- Salida de reserva: Pase Digital Micro-3D CSS, descarga `.ics` (alarmas 24h y 2h), enlace a Google Calendar, enlace `wa.me` y tarjeta de Pago Móvil con aviso de confirmación previa.
- Bot Web guiado (State Machine) con 4 flujos: Agendar, Urgencia, Precios/Pago Móvil y Ubicación.
- Escala a Nivel 3: `SupabaseBookingProvider` + Auth/RLS + Resend + Cron/WhatsApp Cloud API.

## 4. Contenido Demostrativo
Todos los nombres, registro COV, teléfonos, direcciones, horarios y tarifas en `src/config/site.config.ts` son **datos demostrativos** de portafolio y no métricas ni testimonios inventados de clientes reales.
