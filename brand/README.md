# Marca — Práctica Colectiva El Refugio

Versión simplificada de la identidad, pensada para funcionar a tamaños pequeños
(encabezado, favicon, redes) sin perder los elementos reconocibles: el barril de
bomba, la madera y los colores del bohío.

## Archivos

| Archivo | Uso |
|---|---|
| `isotipo.svg` | Marca principal (barril), para el encabezado del sitio |
| `isotipo-512.png` | Versión PNG de la marca principal |
| `favicon.svg` | Favicon vectorial (versión más gruesa, optimizada a 16 px) |
| `favicon-512.png` | Favicon en PNG |
| `logo-horizontal.png` | Logotipo horizontal con fondo transparente |
| `logo-horizontal-crema.png` | Logotipo horizontal sobre crema, para documentos y redes |

Los favicons que usa el sitio están en la raíz del repositorio:
`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`,
`icon-512.png` y `site.webmanifest`.

## Colores

| Color | Hex | Uso |
|---|---|---|
| Verde selva | `#1A3A32` | Fondo de la marca, títulos |
| Rojo vino | `#7B1C2E` | Cuerpo del barril, acentos |
| Crema | `#F9F6F0` | Aros, fondo claro |
| Madera | `#C2903E` | Piel del tambor, detalles |
| Teal | `#007B85` | Texto secundario, enlaces |

## Tipografía

- **Bitter Bold** para el nombre “El Refugio”.
- **Inter** para textos pequeños y la línea superior.

## Uso correcto

- Tamaño mínimo del isotipo: 24 px. Por debajo de 32 px, usar `favicon.svg`.
- Dejar un margen libre alrededor equivalente al 15 % del ancho del isotipo.
- Sobre fondos claros, usar la versión con fondo verde incluido.
- Sobre fondos oscuros, usar el isotipo tal cual (ya tiene fondo verde).
- No deformar, no rotar, no cambiar los colores ni añadir sombras.
- No usar el logotipo ilustrado original a tamaños menores de 80 px: sus
  detalles se pierden y pesa 1.66 MB.

## Instalación del favicon

```html
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="#1A3A32">
```
