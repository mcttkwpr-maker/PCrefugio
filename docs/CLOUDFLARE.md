# Despliegue en Cloudflare Pages

El proyecto de Cloudflare Pages se llama **`pcrefugio`** y publica `https://pcrefugio.pages.dev`.

Actualmente la producción sirve la versión estática anterior. La rama **`astro-migracion`** contiene la versión Astro + Sveltia y **no debe fusionarse** hasta que la configuración de build esté cambiada y la vista previa esté aprobada.

## 1. Cambiar la configuración de build

En el panel de Cloudflare:

**Workers & Pages → pcrefugio → Settings → Build configuration**

| Campo | Valor |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (vacío) |
| Node version | `24` (variable `NODE_VERSION=24`; Astro 7 exige 22.23.4 o superior) |
| Variable opcional | `SITE_URL=https://tudominio.com` cuando el dominio esté conectado |

`wrangler.toml` declara el binding D1 `DB` y el directorio `dist`. No lo elimines: la función `/api/contacto` lo necesita. La base es `el-refugio-db` y las migraciones están en `migrations/`.

Guardar y hacer un **Retry deployment** o esperar el próximo push.

> La configuración anterior usaba Eleventy (`npx @11ty/eleventy` + `_site`). Al cambiar a Astro, los archivos `.eleventy.js`, `.eleventyignore` y `colectivo.11tydata.js` dejan de usarse.

## 2. Publicar la vista previa

```bash
git switch astro-migracion
git push -u origin astro-migracion
```

Cloudflare crea una vista previa en:

`https://astro-migracion.pcrefugio.pages.dev`

Comprobar:

- `/` y `/colectivo` con estilos.
- `/blog`, `/eventos`, `/talleres` (estados vacíos).
- `/admin/` carga el panel.
- `/favicon.svg`, `/site.webmanifest`, `/robots.txt`, `/sitemap-index.xml`.

## 3. Pasar a producción

Cuando la vista previa esté aprobada:

```bash
git switch main
git merge --no-ff astro-migracion
git push origin main
```

Cloudflare reconstruye y publica en `pcrefugio.pages.dev`.

## 4. Dominio

El dominio `practicacolectivaelrefugio.com` sigue en GoDaddy y **no** se toca en esta fase. Cuando el sitio esté aprobado:

1. Añadir el dominio a Cloudflare y copiar los nameservers.
2. Revisar y recrear los registros DNS (DMARC incluido).
3. Cambiar los nameservers en GoDaddy con autorización.
4. Agregar el dominio y `www` en Pages.
5. Activar HTTPS estricto y redirección canónica.

## 5. Formularios

El formulario de contacto envía a `/api/contacto`, pero el backend todavía no está implementado. Antes de publicarlo hay que crear una **Pages Function** con validación, Turnstile y almacenamiento en **D1** (o un servicio de formularios). No debe almacenarse ningún dato personal en el repositorio.
