# PRODUCT.md — Corte Noble Carnicería & Charcutería (Proyecto 3)

## 1. Propósito y Audiencia
- **Producto:** Plantilla White-Label de lista de precios diaria, pedidos por peso/presupuesto y seguimiento de estado para carnicerías y charcuterías en Venezuela.
- **Audiencia:** Compradores locales (móvil primero) que comparan precios por kilo en USD/Bs. BCV, piden por fracciones (`250g/500g/1kg`) o por monto exacto (`$5 de molida`), especifican el corte/rebanado y necesitan saber cuándo pasar a retirar o cuándo salió el delivery.
- **Acción principal (Job):** Consultar precios actualizados, armar un pedido con preferencia de corte, enviarlo a WhatsApp y seguir su estado en `/pedido/[code]`.

## 2. Alcance Funcional (Nivel 2 — Patrón Adapter sin Supabase en Demo)
- `src/config/site.config.ts` como fuente única de verdad (catálogo por peso/unidad, `inStock`, cortes, zonas de delivery con `feeUsd: number | null`, Pago Móvil y horarios).
- `OrderProvider` con `DemoOrderProvider` en `localStorage` + `BroadcastChannel` / `storage` y 2 órdenes demo precargadas (`CAR-1001` en preparación y `CAR-1002` listo para retirar) con aviso discreto de sincronización local entre pestañas.
- Modo dual "Por gramos" o "Por presupuesto ($)" (mínimo `$1`, gramos redondeados a múltiplos de `5g/10g`), manejo seguro de `deliveryFeeUsd: null` ("Total productos + delivery por confirmar") y exclusión de `inStock: false` tanto en compra como en el copiador de Lista del Día.
- Vista `/despacho` en modo `Operate` para avanzar estados, registrar peso final de balanza, enviar alertas 1-clic a WhatsApp y copiar la Lista del Día para Estados de WhatsApp.
- Escala a Nivel 3: `SupabaseOrderProvider` (Realtime + Auth/RLS en `/despacho`).

## 3. Contenido Demostrativo
Todos los productos, precios, órdenes iniciales y datos bancarios en `src/config/site.config.ts` son **datos demostrativos** de portafolio.
