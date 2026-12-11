# Práctica Colectiva El Refugio

Sitio web autoadministrable para la Práctica Colectiva El Refugio (Vega Alta, Puerto Rico). Está construido con **Astro 7** y **Sveltia CMS**, y se publica en **Cloudflare Pages**.

## Requisitos

- Node.js 22.23.4 o superior.
- Git.

## Comandos

```bash
npm install       # instalar dependencias
npm run dev       # servidor local en http://localhost:4321
npm run build     # generar el sitio en dist/
npm run preview   # previsualizar el build
npm run check     # comprobar tipos y errores de Astro
```

## Estructura

```
public/
  admin/          Panel de Sveltia CMS (index.html + config.yml)
  img/            Imágenes del sitio
  uploads/        Imágenes que sube el CMS
src/
  components/     Header, Footer, bloques y tarjetas
  content/        Contenido editable (páginas, blog, eventos, talleres, equipo, ajustes)
  layouts/        BaseLayout con SEO y estructura
  lib/            Utilidades de fechas, Markdown y tipos
  pages/          Rutas del sitio
  styles/         CSS global
```

## Contenido

Todo el contenido se administra desde `/admin/`. Las páginas institucionales se arman con bloques (portada, texto, tarjetas, galería, cita, CTA, eventos, blog, equipo y formulario) que se pueden agregar, quitar y reordenar.

- **Páginas:** `src/content/pages/*.yml`
- **Blog:** `src/content/posts/*.md`
- **Eventos:** `src/content/events/*.yml`
- **Talleres:** `src/content/workshops/*.yml`
- **Equipo:** `src/content/team/*.yml`
- **Configuración:** `src/content/settings/site.yml`

Las colecciones vacías se muestran con un mensaje de “próximamente” y se activan en cuanto se publica el primer contenido.

### Marca y colores

En **Configuración → Datos del sitio → Marca y colores** se puede cambiar el logo, el nombre corto, la línea superior y los colores principales del sitio (fondo, texto, color principal, botones, enlaces y detalles). Al guardar, el CMS hace commit y Cloudflare reconstruye el sitio.

También se pueden cambiar el **favicon**, el **icono para iOS** y la **imagen para compartir (OG)**. Si se dejan vacíos, se usan los archivos fijos del proyecto.

## Despliegue

Cloudflare Pages debe usar:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version:** 22 o superior
- **Production branch:** `main`

Ver [docs/CLOUDFLARE.md](docs/CLOUDFLARE.md) para el paso a paso.

## Panel de administración

Sveltia CMS Additions aporta inicio de sesión, roles, bloqueo de entradas y comentarios. El Worker está desplegado en `elrefugio-cms-auth.pinolero-tic.workers.dev` y la configuración está en `public/admin/config.yml`.

Ver [docs/CMS-SETUP.md](docs/CMS-SETUP.md).

## Formularios

El formulario de contacto guarda en **Cloudflare D1** (`contact_messages`) con validación en servidor, honeypot y límite de envíos. También existe la tabla `registrations` para inscripciones futuras.

Ver [docs/FORMULARIOS.md](docs/FORMULARIOS.md) para consultar y exportar los mensajes.

## Estado actual

- [x] Base Astro con páginas, blog, eventos, talleres, equipo y SEO.
- [x] Panel de Sveltia CMS con colecciones y bloques.
- [x] Autenticación con Sveltia CMS Additions y GitHub App conectada.
- [x] Configuración de build de Cloudflare en Astro.
- [x] Logo, colores, favicon e imagen OG editables desde el CMS.
- [x] Formulario de contacto con D1, validación y límite de envíos.
- [x] Contenido inicial de eventos y blog.
- [ ] Turnstile y aviso por correo de nuevos mensajes.
- [ ] Formulario de inscripción a eventos/talleres sobre `registrations`.
- [ ] Equipo y talleres reales.
- [ ] Enlazar el dominio `practicacolectivaelrefugio.com` a Cloudflare.
