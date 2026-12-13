# Estudio Web Modular — Portafolio White-Label (Venezuela)

Portafolio multiproyecto construido en **Next.js (App Router)**, **TypeScript estricto**, **Tailwind CSS v4**, **Lucide Icons** y **Motion**, organizado bajo arquitectura **White-Label** (`src/config/site.config.ts` + variables CSS) para adaptar cada plantilla a un cliente real en minutos.

## Proyectos incluidos

| Proyecto | Puerto local | Rutas clave | Tests (`Vitest`) |
| :--- | :---: | :--- | :---: |
| **00 · Portfolio Hub** (`proyectos/00-portafolio-hub`) | `3010` | `/` *(Dusk oscuro + Refract claro, Showreel + 3 clips HyperFrames)* | `1/1` |
| **01 · Clínica Dental Aura** (`proyectos/01-clinica-odontologica`) | `3011` | `/`, `/admin` *(citas demo y recordatorios 1-clic)* | `16/16` |
| **02 · Atelier Nude Nails** (`proyectos/02-estudio-manicure`) | `3012` | `/` *(Lookbook, favoritos `localStorage`, cotizador sin doble cobro)* | `10/10` |
| **03 · Corte Noble Carnicería** (`proyectos/03-carniceria-charcuteria`) | `3013` | `/`, `/pedido/[code]`, `/despacho` *(balanza + Lista del Día)* | `11/11` |

## Comandos desde la raíz

```bash
# Levantar los 4 servidores compilados en producción (3010..3013)
npm run start

# Levantar los 4 servidores en desarrollo
npm run dev

# Compilar los 4 proyectos
npm run build:all

# Correr toda la suite unitaria en src/lib/ (38/38 tests)
npm run test:all
```

## Despliegue gratuito (Vercel Hobby o Cloudflare Pages)

Cada carpeta dentro de `proyectos/` es una app Next.js independiente (Nivel 2, sin base de datos activa requerida en la demo):

1. Sube este repositorio a GitHub.
2. En **Vercel (plan Hobby gratuito)** o **Cloudflare Pages**, crea 4 proyectos apuntando al mismo repo y cambia únicamente el **Root Directory** de cada uno:
   - `proyectos/01-clinica-odontologica`
   - `proyectos/02-estudio-manicure`
   - `proyectos/03-carniceria-charcuteria`
   - `proyectos/00-portafolio-hub`
3. En las **Environment Variables** de `00-portafolio-hub`, define las URLs públicas de las 3 demos:
   - `NEXT_PUBLIC_CLINIC_URL`
   - `NEXT_PUBLIC_MANICURE_URL`
   - `NEXT_PUBLIC_BUTCHER_URL`

## Adaptar a un cliente real

1. Revisa `PROJECT.md`, `PRODUCT.md` y `DESIGN.md` dentro de la carpeta del rubro elegido.
2. Edita **solo** `src/config/site.config.ts` (marca, WhatsApp, horarios `America/Caracas`, Pago Móvil, catálogo/servicios) y los tokens de color en `src/app/globals.css`.
3. Sustituye las imágenes en `public/` y, si el cliente contrata base de datos o automatización real, escala de **Nivel 2 → Nivel 3** siguiendo `AGENTS.md`.
