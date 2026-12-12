# PRODUCT.md — Hub de Portafolio White-Label

## 1. Propósito y Audiencia
- **Producto:** Página de entrada / estudio demostrativo neutral (White-Label) que centraliza los 3 proyectos web de portafolio con capturas reales, recorridos en video HyperFrames y enlaces directos a cada demo en vivo.
- **Audiencia:** Dueños de pequeñas y medianas empresas en Venezuela (clínicas, estudios de belleza, comercios de alimentos y servicios) que evalúan contratar un sitio web moderno enfocado en conversión por WhatsApp.
- **Acción principal (Job):** Explorar los 3 proyectos reales (capturas multi-vista + video), probarlos en vivo y solicitar una cotización estructurada hacia WhatsApp.

## 2. Arquitectura Neutral (Lista para Marca Personal)
- Todos los textos, datos de contacto, URLs de demos (`NEXT_PUBLIC_*` con fallback `localhost:3011..3013`) y presets de rebranding viven en `src/config/site.config.ts`.
- Cero marca personal hardcodeada en componentes JSX.
