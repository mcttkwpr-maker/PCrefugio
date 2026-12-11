# Configurar Sveltia CMS

El panel está en `/admin/` y el archivo de configuración es `public/admin/config.yml`.

Usamos **Sveltia CMS Additions** porque está pensado para equipos con personas que no tienen cuenta de GitHub y añade roles, bloqueo de entradas y comentarios. El CMS guarda los cambios como commits en el repositorio; Cloudflare Pages reconstruye el sitio.

## 1. Desplegar el Worker

1. Abre el botón de despliegue oficial:

   https://deploy.workers.cloudflare.com/?url=https://github.com/sveltia/sveltia-cms-additions/tree/main/templates/cloudflare

2. Genera un `ADMIN_SECRET` de al menos 32 caracteres y guárdalo en un gestor de contraseñas:

   ```bash
   openssl rand -base64 32
   ```

3. Completa el despliegue. Cloudflare copia el repositorio a tu cuenta, crea el Durable Object y publica el Worker.
4. En **Workers & Pages → [el Worker] → Domains**, activa la URL de producción `*.workers.dev`.

## 2. Conectar el CMS

Copia la URL del Worker (por ejemplo `https://sveltia-cms-additions.tu-subdominio.workers.dev`) y edita `public/admin/config.yml`:

```yaml
backend:
  name: github
  repo: mcttkwpr-maker/PCrefugio
  branch: main
  auth_type: additions
  base_url: https://sveltia-cms-additions.tu-subdominio.workers.dev
```

Reemplaza la URL de ejemplo. Haz commit y espera el despliegue de Pages.

## 3. Completar el asistente

1. Abre `https://tudominio.com/admin/`.
2. Elige **Use Admin Secret** e introduce el secreto.
3. El asistente crea la primera cuenta de administración y registra el dominio del sitio.
4. Conecta GitHub: autoriza la GitHub App que crea el asistente e instálala **solo** en el repositorio `PCrefugio`.
5. Inicia sesión con la cuenta de administración.

## 4. Personas y roles

En **Administration** puedes crear usuarios y asignarles:

- **Superadmin / Admin:** acceso total, configuración y usuarios.
- **Editor:** crea y publica contenido.
- **Viewer:** solo lectura.

Esto cubre el requisito de roles sin depender de que cada persona tenga cuenta de GitHub.

## 5. Probar en local

1. `npm run dev`
2. Abre `http://localhost:4321/admin/index.html` en Chrome o Edge.
3. **Work with Local Repository** y selecciona la carpeta raíz del proyecto.
4. Edita; los cambios se guardan en los archivos locales. Revisa el diff, haz commit y push con Git.

El flujo local no necesita autenticación y sirve para probar la configuración y los formularios del CMS antes de publicar.

## 6. Seguridad

- Activa 2FA en Cloudflare y GitHub.
- Guarda `ADMIN_SECRET` solo en el gestor de contraseñas.
- Instala la GitHub App solo en este repositorio.
- No concedas acceso de escritura a quien no deba publicar.
- Revisa los dominios permitidos en la administración de Additions.
- El panel `/admin/` está marcado `noindex` y bloqueado en `robots.txt`, pero **no** es privado por sí solo: la autenticación es la que protege el acceso.
