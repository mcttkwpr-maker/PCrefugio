# Auditoría de producción

**Sitio:** Práctica Colectiva El Refugio  
**Producción actual:** https://practicacolectivaelrefugio.com  
**Fecha:** 11 de diciembre de 2026  
**Alcance:** revisión técnica de build, enlaces, SEO, accesibilidad, encabezados, formularios, CMS, D1 y preparación para el dominio oficial. No sustituye una revisión legal.

## Veredicto

**Apto para publicar en el dominio oficial con condiciones.** El dominio, HTTPS, el canonical y la redirección de `www` ya están activos. Los pendientes son operativos: avisos por correo, contenido real, prueba manual de Turnstile y respaldos.

La base técnica está estable: el build pasa, no hay enlaces internos rotos, la accesibilidad automatizada quedó en cero violaciones y los formularios rechazan envíos sin verificación.

## Bloqueadores antes de lanzamiento

| Prioridad | Punto | Estado |
|---|---|---|
| P0 | **Aviso por correo:** el código ya está implementado; falta activar Email Service, verificar el Gmail como destino y guardar `EMAIL_API_TOKEN`. | Configuración pendiente |
| P1 | **Turnstile real no se probó en un navegador normal.** Se validó el flujo con las claves de prueba de Cloudflare; el navegador automatizado no resuelve el reto real. | Verificar manualmente |
| P1 | **Contenido incompleto para lanzar:** no hay talleres publicados, el equipo está vacío y los dos eventos existentes ya pasaron. | Pendiente |
| P1 | **Rotar la clave de emergencia del panel.** La clave `ADMIN_PANEL_TOKEN` se compartió en la conversación. El panel ya usa las cuentas del CMS, así que la clave es solo un respaldo. | Recomendado |
| P1 | **Revisión legal** de Privacidad y Términos antes de una campaña o solicitud de fondos. | Recomendado |
| P1 | **Respaldos de D1.** Time Travel está activo (7 días en Free) y el workflow semanal cifrado está creado; faltan los secretos de GitHub. | Configuración pendiente |

## Lo que se corrigió durante la auditoría

- `robots.txt` apuntaba al dominio viejo. Ahora se genera desde `Astro.site` y apunta al sitemap correcto.
- El **panel privado aparecía en el sitemap**. Se excluyó `/admin/` y se mantiene `noindex`.
- Se agregó **HSTS** (`Strict-Transport-Security`).
- Se corrigieron **contrastes de texto** que fallaban WCAG AA.
- Se agregaron encabezados `h2` en Blog y Talleres para orden correcto de encabezados.
- El pie ahora muestra iconos de Facebook y TikTok, y prepara Instagram, YouTube y WhatsApp.
- Se crearon `/semillero`, `/privacidad` y `/terminos`, enlazadas desde el menú y el pie.

## Evidencia técnica

| Prueba | Resultado |
|---|---|
| `npm run build` | 16 páginas, sin errores |
| `npx astro check` | 0 errores, 0 avisos, 0 sugerencias |
| Enlaces internos y assets | 0 rotos |
| Página 404 | Responde 404 correctamente |
| Sitemap | 14 URLs públicas; `/admin/` excluido |
| Robots | `Sitemap: https://practicacolectivaelrefugio.com/sitemap-index.xml`; `/admin/` y `/uploads/` bloqueados |
| Axe (WCAG 2.0/2.1 A y AA + best practices) | **0 violaciones** en Inicio, Colectivo, Eventos, Talleres, Blog, Contacto, Semillero, Privacidad y Términos |
| Encabezados | HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN` |
| Formulario de contacto sin Turnstile | 400 (rechazado) |
| Inscripción sin Turnstile | 400 (rechazado) |
| API del panel sin sesión | 401 (rechazado) |
| Base D1 | Tablas `contact_messages` y `registrations`; 0 mensajes y 0 inscripciones al cierre |
| Repositorio | Público, rama `main` |
| Dominio del proyecto Pages | `practicacolectivaelrefugio.com` y `www` |
| HTTPS y canonical | Activos en el dominio oficial; canonical y OG usan el dominio oficial |
| Redirección `www` | 301 hacia `https://practicacolectivaelrefugio.com` |
| `pcrefugio.pages.dev` | Sigue respondiendo 200; es el deployment de respaldo |

La accesibilidad automatizada no sustituye una prueba manual con teclado y lector de pantalla. Antes de lanzar conviene probar el menú móvil, el formulario y la inscripción con una persona usuaria real.

## Dominio y certificado

- **Dominio principal:** https://practicacolectivaelrefugio.com
- **www:** redirige con 301 al dominio principal.
- **Nameservers:** `gemma.ns.cloudflare.com` y `walt.ns.cloudflare.com`.
- **HTTPS:** activo para el dominio raíz y `www`.
- **Canonical, OG y sitemap:** usan el dominio oficial.
- **DMARC:** se conservó el TXT existente.
- **Correo:** no hay MX; la dirección de contacto sigue siendo Gmail.
- **CMS:** falta agregar el dominio oficial a los **Dominios permitidos** de Sveltia Additions. Hazlo desde `/admin/` → Administration → Domains. Sin ese paso, el CMS puede abrir en el dominio nuevo pero rechazar el inicio de sesión.
- **`pcrefugio.pages.dev`:** sigue disponible como respaldo del deployment. Se puede redirigir al dominio oficial después de configurar el CMS.

## Rendimiento y mejoras recomendadas

- Las imágenes principales son PNG/JPEG de 300–600 KB. Conviene convertirlas a WebP/AVIF y generar versiones responsivas.
- El hero de Inicio pesa aproximadamente 347 KB; es la imagen LCP.
- Las tarjetas de la portada usan `loading="lazy"`, pero no tienen `srcset`.
- No hay CSP. Se puede añadir una política compatible con Turnstile, Google Fonts y Sveltia CMS, probándola primero.
- No hay analítica ni Search Console configurados.

## Repositorio privado: ¿se pierde el acceso?

**No, si Cloudflare y el CMS conservan acceso al repositorio.**

Cloudflare Pages está conectado por **GitHub App**. Los repositorios privados son compatibles. La visibilidad del repositorio no elimina por sí sola la instalación de la app, pero debes verificarlo después del cambio:

1. En GitHub: **Settings → Applications → Cloudflare Pages → Configure** y confirma que `PCrefugio` está incluido.
2. En Cloudflare: **Pages → pcrefugio → Settings → Build → Git Repository → Manage** y revisa la conexión.
3. En GitHub: confirma que la app de Sveltia Additions (`sveltia-cms-mcttkwpr-maker-pc-ebbb`) sigue instalada en el repositorio.
4. Haz un cambio de prueba desde el CMS y otro `git push`; ambos deben generar un deployment.

La **llave SSH** local (`git@github.com:mcttkwpr-maker/PCrefugio.git`) sigue funcionando con un repositorio privado. D1 no depende de GitHub.

Importante: pasar el repositorio a privado **no hace privado el sitio**. `pcrefugio.pages.dev` seguirá siendo público. Para restringir el sitio se necesita Cloudflare Access u otra capa de autenticación.

## Dónde está D1

D1 es un recurso de la **cuenta de Cloudflare**, no del repositorio ni del proyecto de Pages.

- Panel: **Workers & Pages → D1 SQL Database → `el-refugio-db`**
- Enlace directo: https://dash.cloudflare.com/a261a5753fa779de45cd4b2ca3780617/d1
- ID: `31f2ce1f-c2f4-4c70-84f6-4db198550838`
- Tablas: `contact_messages`, `registrations`
- Binding de la función: `DB`, declarado en `wrangler.toml`

Desde la consola de D1 se pueden ver filas, ejecutar SQL y exportar. También:

```bash
npx wrangler d1 execute el-refugio-db --remote --command \
  "SELECT id, created_at, name, email, status FROM registrations ORDER BY created_at DESC;"
```

## Checklist de lanzamiento

- [x] Conectar `practicacolectivaelrefugio.com` a Cloudflare Pages.
- [x] Configurar el dominio oficial como `Astro.site` y reconstruir.
- [x] Actualizar `site_url` y `display_url` en `public/admin/config.yml`.
- [x] Redirigir `www` al dominio principal.
- [ ] Agregar `practicacolectivaelrefugio.com` y `www` a los dominios permitidos de Sveltia Additions.
- [ ] Decidir si `pcrefugio.pages.dev` redirige al dominio oficial después de configurar el CMS.
- [ ] Activar Email Service, verificar el Gmail del colectivo y guardar `EMAIL_API_TOKEN`. Ver [EMAIL.md](EMAIL.md).
- [ ] Agregar los secretos del workflow de respaldo y ejecutarlo una vez. Ver [RESPALDOS.md](RESPALDOS.md).
- [ ] Probar Turnstile en un navegador real: contacto e inscripción.
- [ ] Publicar al menos un evento futuro y un taller con inscripción.
- [ ] Completar equipo y contenido real.
- [ ] Rotar `ADMIN_PANEL_TOKEN` o eliminarlo si el acceso por CMS es suficiente.
- [ ] Revisar Privacidad y Términos con asesoría legal.
- [ ] Configurar los secretos del respaldo semanal y probar una restauración. Time Travel ya está activo.
- [ ] Verificar acceso de Cloudflare y Sveltia al repositorio después de hacerlo privado.
- [ ] Configurar Search Console y una analítica sin cookies si se desea.
- [ ] Optimizar imágenes a WebP/AVIF.
- [ ] Evaluar una CSP y Cloudflare Access para `/admin/*`.

## Comandos útiles

```bash
# Build y verificación
npm run build
npx astro check

# Estado de D1
npx wrangler d1 execute el-refugio-db --remote --command \
  "SELECT COUNT(*) AS mensajes FROM contact_messages;"

# Desplegar secreto del panel (si se rota)
npx wrangler pages secret put ADMIN_PANEL_TOKEN --project-name pcrefugio
```

## Documentos relacionados

- [Formularios](FORMULARIOS.md)
- [Inscripciones](INSCRIPCIONES.md)
- [Panel](PANEL.md)
- [Cloudflare](CLOUDFLARE.md)
