# Plantillas de WhatsApp — Corte Noble Carnicería & Charcutería (Proyecto 3)

Todas las URLs `/pedido/[code]` usan `siteConfig.brand.siteUrl` con fallback a `window.location.origin` y se codifican con `encodeURIComponent` desde `src/lib/whatsapp.ts`.

## 1. Comanda de Pedido con Pesos y Cortes (Cliente -> Carnicería)
```text
¡Hola! Acabo de armar un pedido desde la web 🥩

*Orden:* #{{orderCode}}
*Seguimiento:* {{trackingUrl}}

*Detalle del pedido:*
{{itemsLines}}

*Modalidad:* {{fulfillmentSummary}}
*Total estimado:* {{totalSummary}}
*Pago previsto:* {{paymentMethod}}

Quedo atento(a) a la confirmación del peso final para transferir. [Ref: Web-Pedido]
```
*(Si `deliveryFeeUsd === null`, `totalSummary` muestra `Total productos ($XX.XX) + delivery por confirmar`).*

## 2. Aviso de Pedido Listo + Balanza + Pago Móvil (`/despacho` -> Cliente)
```text
¡Hola {{customerName}}! Tu pedido *#{{orderCode}}* en *{{brandName}}* ya está *LISTO PARA RETIRAR* ✅

*Monto final verificado en balanza:* {{verifiedTotalSummary}}
*Seguimiento:* {{trackingUrl}}

*Datos para Pago Móvil:*
Banco: {{pagoMovilBank}}
RIF: {{pagoMovilRif}}
Teléfono: {{pagoMovilPhone}}

Puedes pasar por mostrador con tu código o enviar el capture por aquí para agilizar la entrega.
```
*(Cuando `/api/bcv-rate` está disponible, `verifiedTotalSummary` incluye el equivalente exacto en Bs. BCV; si no, muestra solo USD + aviso de tasa BCV sujeta a verificación).*

## 3. Aviso de Pedido en Camino (`/despacho` -> Cliente)
```text
¡Hola {{customerName}}! 🛵 Tu pedido *#{{orderCode}}* ya va *EN CAMINO A DOMICILIO*.

*Tiempo estimado:* {{etaMinutes}}
*Estado en vivo:* {{trackingUrl}}

Por favor mantente atento(a) al teléfono para recibir al motorizado.
```
