\# AGENTS.md — Estudio Web White-Label (Escalado Progresivo)



Este documento gobierna a los agentes de IA (\*\*Antigravity CLI `agy`\*\*, \*\*Gemini CLI\*\* o \*\*Antigravity IDE\*\*) dentro de este espacio de trabajo multiproyecto. Integra cinco marcos de ingeniería y diseño de forma proporcional a la complejidad real de cada proyecto:



1\. \*\*Hallmark (`nutlope/hallmark`):\*\* Diseño \*greenfield\*, rediseños (`/hallmark redesign`) y auditorías (`/hallmark audit`). Rompe layouts genéricos, impone la compuerta \*\*Hero-First\*\*, 3 niveles de calidad (\*The Floor\*, \*Reflex Gates\*, \*Finish Checks\*) y verificación renderizada (`sloplint.mjs --render`).

2\. \*\*Impeccable (`pbakaus/impeccable`):\*\* Vocabulario de refinamiento visual (`PRODUCT.md` vs. `DESIGN.md`), 63 detectores deterministas a costo cero (`npx impeccable detect`) y severidades \*\*P0–P3\*\* (`/impeccable critique`, `audit`, `distill`, `harden`, `polish`, `live`).

3\. \*\*Taste Skill (`leonxlnx/taste-skill`):\*\* Criterio estético comercial (fotografía real verificada, tipografía limpia, disciplina en efectos 3D/WebGL) y reglas de \*App Screens\* para paneles administrativos.

4\. \*\*Emil Kowalski (`emilkowalski/skills`):\*\* Física de micro-interacciones (`scale(0.97)` en `:active`, cero `scale(0)`, 120fps con `transform`/`opacity`), prototipado rápido (`/prototype`), selección de librerías (`/pick-ui-library`), `/mobile-native`, `/break-ui`, `/fix-layout-shift` y `/learn-taste`.

5\. \*\*Matt Pocock (`mattpocock/skills`):\*\* Ingeniería bajo demanda: interrogatorio previo (`/grill-with-docs`), balas trazadoras (`/to-tickets`), TDD en costuras (`/tdd`), depuración en bucle cerrado (`/diagnosing-bugs`) y mejora continua (`/retro`).



\---



\## 1. Regla de Aislamiento de Espacio de Trabajo



\- Antes de editar código o proponer arquitectura, el agente DEBE leer el archivo \*\*`PROJECT.md`\*\* dentro de la carpeta del proyecto activo (`proyectos/<nombre>/PROJECT.md`) para conocer su \*\*Nivel de Complejidad\*\*, modo visual y alcance.

\- \*\*Prohibido cruzar fronteras:\*\* Nunca modificar archivos, dependencias ni configuraciones de otros proyectos hermanos dentro de `proyectos/`.

\- \*\*Stack base obligatorio:\*\* Next.js (App Router), TypeScript estricto, Tailwind CSS y Lucide Icons.



\---



\## 2. Arquitectura White-Label (Obligatoria en Todos los Proyectos)



Todos los proyectos se diseñan como \*\*plantillas modulares\*\* fáciles de rebrandear para clientes reales:



1\. \*\*Cero datos de negocio hardcodeados en componentes JSX:\*\* Nombre del negocio, teléfonos, WhatsApp, horarios, dirección, catálogo de servicios/productos, preguntas frecuentes del bot y textos clave deben vivir centralizados en `src/config/site.config.ts` (tipado en TypeScript).

2\. \*\*Tematización por Variables CSS:\*\* La paleta de colores, radios y tipografías se definen como tokens semánticos (`--color-primary`, `--color-accent`, `--color-surface`, etc.) en `globals.css` / configuración de Tailwind, de modo que cambiar la identidad visual de un cliente tome minutos.

3\. \*\*Bot Web + Puente a WhatsApp:\*\* El widget de atención integrado lee sus respuestas y opciones desde `site.config.ts` y genera enlaces `https://wa.me/...` con plantillas prellenadas y correctamente codificadas (`encodeURIComponent`) a través de helpers puros en `src/lib/whatsapp.ts`.



\---



\## 3. Sistema de Escalado Progresivo (Anti-Burocracia)



El agente adapta su proceso automáticamente según el \*\*Nivel\*\* declarado en el `PROJECT.md` del proyecto activo. \*\*Nunca aplicar procesos de un nivel superior si el proyecto no los requiere.\*\*



| Dimensión | Nivel 1: Showcase / White-Label \*(Default)\* | Nivel 2: Lógica Interactiva \*(Carrito / Calculadoras)\* | Nivel 3: Full-Stack / Cliente Real \*(DB / Auth / Tracking)\* |

| :--- | :--- | :--- | :--- |

| \*\*Cuándo aplica\*\* | Landing interactiva, catálogo estático, portafolio visual, widget con envío a WhatsApp. Sin DB. | Agrega lógica crítica en cliente: carrito de pedidos, cálculo por peso/tasa BCV, agenda local o validaciones complejas. | Introduce base de datos (Supabase/PostgreSQL), autenticación/RBAC, citas persistentes, tracking real o webhooks (n8n). |

| \*\*Entrevista y Spec\*\* | Entrevista breve (máx. 3–5 preguntas si hay dudas). Sin `docs/specs/` ni ADRs. | Breve plan en `tasks/todo.md` + contratos de tipos/Zod para la lógica de negocio. | Completo: `/grill-with-docs` → `/to-spec` (`docs/specs/`) + `docs/adr/` + `GLOSSARY.md` + `/to-tickets`. |

| \*\*Pruebas y TDD\*\* | \*\*Sin TDD.\*\* Verificación con `tsc`, `npm run build` y auditorías visuales. | \*\*TDD quirúrgico solo en `src/lib/`\*\* (Vitest sobre cálculos, precios y plantillas `wa.me`). Sin tests de UI. | \*\*TDD estricto en costuras públicas\*\* (Server Actions, API Routes, reglas de negocio y flujos críticos). |

| \*\*Subagentes\*\* | Solo `@frontend-engineer` (diseño/auditoría visual) y `@debugger` si surge un bug rebelde. | `@frontend-engineer` + `@test-engineer` (solo para `src/lib/`). | Equipo completo: `@system-architect`, `@frontend-engineer`, `@security-auditor`, `@test-engineer`, `@debugger`. |

| \*\*Documentación\*\* | Solo `PROJECT.md`, `PRODUCT.md`, `DESIGN.md` y comentarios clave en `site.config.ts`. | Igual a Nivel 1 + documentación breve de esquemas de configuración. | Sincronización obligatoria de guía operativa/cliente y documentación técnica de arquitectura. |



\### Protocolo de Auto-Escalado (Disparador Automático)

Si el usuario solicita una funcionalidad que supera el nivel declarado en `PROJECT.md` (por ejemplo: \*"ahora guárdame las citas en Supabase"\*, \*"agrega login para el dueño de la carnicería"\* o \*"calcula el total en bolívares con tasa BCV y pesos por gramos"\*), el agente DEBE:

1\. \*\*Detenerse brevemente antes de codificar.\*\*

2\. Informar qué requisito dispara el cambio de nivel (ej. de Nivel 1 → Nivel 2 o Nivel 3).

3\. Proponer actualizar el campo `Nivel` en `PROJECT.md` y activar únicamente las herramientas nuevas necesarias (ej. instalar Vitest, Zod o Supabase).



\---



\## 4. Reglas de Diseño, Efectos Visuales y Anti-Colisión



| Tarea de UI | Skill Dueña | Regla Operativa |

| :--- | :--- | :--- |

| \*\*Creación inicial o rediseño de estructura\*\* | \*\*Hallmark\*\* (`/hallmark`) | \*\*Compuerta Hero-First:\*\* construir, renderizar y aprobar el Hero aislado antes del resto de la página. Evitar repetir el molde genérico `hero → 3 cards → CTA`. |

| \*\*Calidad estética, fotos y presupuesto 3D\*\* | \*\*Taste Skill\*\* | Fotografías coherentes y reales. Para efectos \*\*3D, parallax, blur (glassmorphism) y degradados\*\*: usar librerías ligeras compatibles con Next.js, carga diferida (`dynamic(..., { ssr: false })`), fallback estático en móviles de gama baja y respeto estricto a `prefers-reduced-motion`. Nunca sacrificar legibilidad ni 60/120fps por decoración. |

| \*\*Refinamiento, contraste y limpieza\*\* | \*\*Impeccable\*\* | Correr `npx impeccable detect` antes de cerrar cambios de UI. Usar `/impeccable critique`, `distill`, `harden` o `polish` en componentes puntuales. Resolver siempre P0 y P1. |

| \*\*Micro-interacciones y sensación móvil\*\* | \*\*Emil Kowalski\*\* | `scale(0.97)` en `:active`, cero `scale(0)`, `touch-action: manipulation`, animar solo `transform`/`opacity`. Pasar `/break-ui`, `/mobile-native` y `/fix-layout-shift`. No reinventar modales/drawers/toasts: sugerir `/pick-ui-library`. |

| \*\*Paneles administrativos (si escala a Nivel 3)\*\* | \*\*Taste (App Screens)\*\* + \*\*Impeccable\*\* | Cambiar a modo `Operate`: cromo neutro, color limitado a datos (3–5%), KPIs tipográficos y cero tarjetas anidadas. |



> \*\*Comandos de invocación manual:\*\* Cuando el flujo requiera `/pick-ui-library` o `/review-animations` (`disable-model-invocation: true`), detenerse y pedir al usuario que los ejecute.



\---



\## 5. Reglas Transversales de Código y Calidad



\- \*\*Cero invención de datos críticos:\*\* No inventar métricas de clientes falsas ni testimonios reales; marcar claramente el contenido demostrativo en `site.config.ts`.

\- \*\*Cero código vano:\*\* Sin tipos `any`, sin componentes muertos, sin dependencias zombis.

\- \*\*Ediciones precisas:\*\* Usar diffs quirúrgicos; no reescribir archivos completos sin motivo.

\- \*\*Depuración real:\*\* Ante bugs persistentes, aplicar `/diagnosing-bugs` (reproducir primero en bucle cerrado; nunca adivinar).

\- \*\*Secretos:\*\* Jamás escribir credenciales o tokens en el código; usar `.env.local` y `.env.example`.

\- \*\*Commits:\*\* Seguir \[Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `style:`, `refactor:`, `test:`, `docs:`).

\- \*\*Aprendizaje opcional al cerrar un proyecto:\*\* Sugerir `/learn-taste` (si hubo correcciones de diseño) o `/retro` (si hubo fricciones de flujo).



\---



\## 6. Compuerta de Salida (\*Definition of Done\* por Nivel)



\*\*Obligatorio en TODOS los niveles (Nivel 1+):\*\*

\- \[ ] Datos de negocio y paleta 100% desacoplados en `src/config/site.config.ts` y variables CSS.

\- \[ ] `npm run build` y chequeo de TypeScript pasan con cero errores.

\- \[ ] `npx impeccable detect` limpio (sin P0/P1) y compuerta \*The Floor\* de Hallmark superada (contraste WCAG AA, foco visible, `prefers-reduced-motion`, responsive móvil intacto).

\- \[ ] Micro-interacciones y móvil verificados (`scale(0.97)`, cero `scale(0)`, `/mobile-native`, `/break-ui`).

\- \[ ] Enlaces de WhatsApp probados y correctamente codificados.



\*\*Adicional si el proyecto está en Nivel 2:\*\*

\- \[ ] Tests unitarios en `src/lib/` ejecutados y en verde (`npm test`).



\*\*Adicional si el proyecto está en Nivel 3:\*\*

\- \[ ] Tests de integración/costuras públicas en verde (`npm test`).

\- \[ ] Auditoría de seguridad (`@security-auditor`: RLS/RBAC, Zod, transacciones, cookies/tokens) aprobada.

\- \[ ] Revisión dual `/code-review` (Estándares vs. Spec) y documentación sincronizada.



<!-- BEGIN:nextjs-agent-rules -->



\# This is NOT the Next.js you know



This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node\_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.



This block is written and re-added by `next dev` — verify at `node\_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.



<!-- END:nextjs-agent-rules -->

