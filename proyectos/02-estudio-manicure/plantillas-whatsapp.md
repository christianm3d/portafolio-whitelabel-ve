# Plantillas de WhatsApp — Atelier Nude Nails (Proyecto 2)

Todas las URLs `?design=...` usan `siteConfig.brand.siteUrl` con fallback a `window.location.origin` y se codifican con `encodeURIComponent` desde `src/lib/whatsapp.ts`.

## 1. Reserva de Diseño del Lookbook + Extras
```text
¡Hola! Quiero apartar una cita desde su catálogo 💅

*Diseño elegido:* #{{designCode}} – {{designTitle}}
*Referencia:* {{designUrl}}
*Técnica:* {{techniqueLabel}}
*Largo:* {{lengthLabel}}
*Extras:* {{addonsSummary}}

*Total estimado:* {{totalSummary}}
*Duración aprox.:* {{durationFormatted}}
*Abono para apartar:* {{depositSummary}}

*Disponibilidad:* {{preferredDay}} ({{preferredTurn}})
*Nombre:* {{clientName}}

¿Tienen ese bloque libre para enviar el pago del abono? [Ref: Web-Lookbook]
```

## 2. Flujo "Traigo mi Inspiración" (Pinterest / IG)
```text
¡Hola! 👋 Quisiera cotizar un diseño de inspiración (te adjunto la foto justo después de este mensaje).

*Técnica que busco:* {{techniqueLabel}}
*Largo deseado:* {{lengthLabel}}
*¿Traigo sistema de otro salón?:* {{hasRemoval}}
*Turno preferido:* {{preferredTurn}}

¡Quedo atenta al presupuesto y disponibilidad! [Ref: Web-Bot-Inspo]
```

## 3. Consulta de Favoritos Guardados (Pluralización Dinámica)
```text
¡Hola! Estuve viendo su catálogo y guardé {{favoritesHeading}} ✨

{{favoritesList}}

¿Cuál me recomiendas para mis uñas y qué disponibilidad tienen esta semana? [Ref: Web-Favoritos]
```
*(Nota: `favoritesHeading` renderiza `este diseño favorito` si hay 1, o `estos N diseños favoritos` si hay 2 o 3).*
