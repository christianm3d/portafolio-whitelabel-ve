# Plantillas de WhatsApp — Clínica Dental Aura (Proyecto 1)

Todas las plantillas se generan desde funciones puras en `src/lib/whatsapp.ts` utilizando `encodeURIComponent` y el teléfono configurado en `src/config/site.config.ts`.

## 1. Confirmación de Cita Agendada (Paciente -> Clínica)
```text
¡Hola! Acabo de agendar una cita desde la web 🦷

*Código:* {{bookingCode}}
*Paciente:* {{patientName}}
*Servicio:* {{serviceName}} ({{priceSummary}})
*Especialista:* {{specialistName}}
*Fecha:* {{dateFormatted}}
*Hora:* {{timeFormatted}}
*Método de pago previsto:* {{paymentMethod}}

Quedo atento(a) para confirmar. [Ref: Web-Agendador]
```

## 2. Triage de Urgencia Dental (Paciente -> Clínica)
```text
🚨 *SOLICITUD DE URGENCIA DENTAL*

Hola, necesito atención prioritaria hoy.
*Síntoma:* {{symptom}}
*Desde cuándo:* {{sinceWhen}}
*Nombre:* {{patientName}}

¿Tienen disponibilidad para verme hoy? [Ref: Web-Urgencia]
```

## 3. Consulta de Servicio o Financiamiento (Bot Web -> Clínica)
```text
Hola 👋 Vi en su página el servicio de *{{serviceName}} ({{priceSummary}})*{{financingNote}}. ¿Me podrían indicar disponibilidad esta semana? [Ref: Web-Bot]
```

## 4. Recordatorio Anti-Inasistencia (Clínica `/admin` -> Paciente)
```text
¡Hola {{patientName}}! 👋 Te recordamos tu cita en *{{brandName}}*:

📅 *{{dateFormatted}}*
⏰ *{{timeFormatted}}*
🦷 *{{serviceName}}*
📍 {{landmark}}

Por favor responde *SÍ* para confirmar tu cupo o avísanos si necesitas reprogramar. ¡Te esperamos!
```
