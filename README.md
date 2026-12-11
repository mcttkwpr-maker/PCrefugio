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

### Portadas de página

En **Páginas** están **Inicio**, **El Colectivo**, **Contacto**, **Eventos**, **Talleres** y **Blog**. Cada una tiene un bloque **Portada de la página** con:

- **Imagen de portada** — foto horizontal, preferiblemente de 1600 px o más.
- **Descripción de la imagen** — para lectores de pantalla y redes.
- **Encuadre** — centro, arriba o abajo.
- En Eventos, Talleres y Blog también se pueden cambiar el **texto superior**, el **título** y la **introducción** del encabezado.

En Inicio, El Colectivo y Contacto el título y el texto salen de la sección **Portada**; la imagen se toma del bloque de portada de la página.

Las imágenes se suben al CMS y quedan en `public/uploads`; no hace falta tocar código. Al guardar, el CMS hace commit y Cloudflare reconstruye el sitio.

### El Semillero, privacidad y términos

- **El Semillero** tiene su propia página en `/semillero`, enlazada desde el menú, la portada y el pie. Se edita en **Páginas → El Semillero**.
- **Privacidad** (`/privacidad`) y **Términos** (`/terminos`) son páginas editables desde **Páginas**. Sus enlaces aparecen en el pie.
- La política de privacidad describe los datos de los formularios, D1, Turnstile, retención y derechos de las personas. Conviene que un asesor legal la revise antes de una campaña o financiamiento.

### Redes sociales en el pie

Los iconos se generan desde **Configuración → Redes sociales**. Se muestran Facebook, Instagram, TikTok, YouTube y WhatsApp cuando tienen una URL. Si una red no aparece, revisa que su campo no esté vacío y guarda de nuevo.

### Puertas del Refugio en la portada

La página de inicio incluye la sección **Un refugio con muchas puertas**, con tarjetas para **Talleres, Eventos, El Colectivo, Saberes, El Semillero y Únete**. Cada tarjeta tiene imagen, descripción y enlace, y se edita desde **Páginas → Inicio → Secciones de la página → Secciones del Refugio**.

### Foto del formulario

El formulario se muestra en dos columnas: foto a la izquierda y campos a la derecha. La foto y la frase se pueden cambiar desde **Páginas → Inicio o Contacto → Formulario de contacto → Foto del formulario**. La foto se muestra completa, sin recortar a las personas, y los datos de contacto aparecen debajo.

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

El formulario de contacto guarda en **Cloudflare D1** (`contact_messages`) con validación en servidor, honeypot, Turnstile y límite de envíos. Las inscripciones a eventos y talleres usan `registrations`, con control de cupos y duplicados.

Ver [docs/FORMULARIOS.md](docs/FORMULARIOS.md) y [docs/INSCRIPCIONES.md](docs/INSCRIPCIONES.md) para consultar y exportar los datos.

### Panel de inscripciones y mensajes

Dentro del CMS: **/admin/ → Inscripciones**. También en **https://practicacolectivaelrefugio.com/admin/inscripciones**.

El panel usa la sesión de Sveltia CMS Additions y exige rol **admin**; también acepta una clave de emergencia. Permite ver, filtrar, cancelar y exportar inscripciones y mensajes. Ver [docs/PANEL.md](docs/PANEL.md).

## Correo y respaldos

- **Correo:** el código de avisos ya está en `functions/_lib/email.ts`; falta activar Email Service, verificar el Gmail del colectivo y guardar `EMAIL_API_TOKEN`. Ver [docs/EMAIL.md](docs/EMAIL.md).
- **Respaldos:** Time Travel está activo en D1 (7 días en Free). Además hay un workflow semanal cifrado en `.github/workflows/backup-d1.yml`. Ver [docs/RESPALDOS.md](docs/RESPALDOS.md).

## Auditoría de producción

El dominio oficial ya está conectado. Revisa [docs/AUDITORIA-PRODUCCION.md](docs/AUDITORIA-PRODUCCION.md) para los pendientes de operación, las pruebas realizadas, el acceso con repositorio privado y la ubicación de D1.

## Estado actual

- [x] Base Astro con páginas, blog, eventos, talleres, equipo y SEO.
- [x] Panel de Sveltia CMS con colecciones y bloques.
- [x] Autenticación con Sveltia CMS Additions y GitHub App conectada.
- [x] Configuración de build de Cloudflare en Astro.
- [x] Logo, colores, favicon e imagen OG editables desde el CMS.
- [x] Portadas con imagen editable en Inicio, Colectivo, Contacto, Eventos, Talleres y Blog.
- [x] Página de El Semillero y páginas de Privacidad y Términos.
- [x] Iconos de redes sociales en el pie, incluyendo TikTok.
- [x] Formulario de contacto con D1, validación, Turnstile y límite de envíos.
- [x] Inscripción a eventos/talleres con cupos y control de duplicados.
- [x] Contenido inicial de eventos y blog.
- [x] Panel de inscripciones y mensajes dentro del CMS, con sesión de Additions y exportación CSV.
- [ ] Activar aviso por correo de mensajes e inscripciones (código listo).
- [x] Workflow semanal de respaldo cifrado de D1 (faltan los secretos).
- [ ] Cuentas individuales para el panel (hoy usa la sesión del CMS y una clave de emergencia).
- [ ] Equipo y talleres reales.
- [x] Enlazar el dominio `practicacolectivaelrefugio.com` a Cloudflare, con HTTPS y `www` redirigido.
