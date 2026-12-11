# Respaldos de D1

## 1. Time Travel (automático)

D1 tiene **Time Travel** siempre activo:

- **Workers Free:** 7 días.
- **Workers Paid:** 30 días.

No hay que programar nada para tenerlo. Permite restaurar la base a un minuto específico.

```bash
npx wrangler d1 time-travel info el-refugio-db
```

Restaurar a un bookmark:

```bash
npx wrangler d1 time-travel restore el-refugio-db --bookmark=<BOOKMARK>
```

Restaurar es **destructivo**: reemplaza la base actual. Antes de hacerlo, exporta una copia.

## 2. Respaldo semanal cifrado en GitHub Actions

El repositorio incluye:

`.github/workflows/backup-d1.yml`

Cada lunes a las **06:00 UTC** (2:00 a. m. en Puerto Rico):

1. Exporta `el-refugio-db` a SQL.
2. Cifra el archivo con AES-256 y una frase secreta.
3. Borra el SQL sin cifrar.
4. Sube solo el archivo `.enc` como artefacto de GitHub.
5. Lo conserva **90 días**.

También se puede ejecutar manualmente desde **Actions → Respaldo D1 → Run workflow**.

## Configurar los secretos

En GitHub:

**Settings → Secrets and variables → Actions → New repository secret**

Agrega:

| Secreto | Valor |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Token con **D1 Read** (puede ser el mismo token de correo si también tiene ese permiso) |
| `CLOUDFLARE_ACCOUNT_ID` | `a261a5753fa779de45cd4b2ca3780617` |
| `BACKUP_PASSPHRASE` | Frase larga y única; guárdala en el gestor de contraseñas |

La frase `BACKUP_PASSPHRASE` **no se puede perder**: sin ella no se pueden abrir los respaldos.

## Ejecutar una prueba

1. **Actions → Respaldo D1 → Run workflow**.
2. Espera a que termine.
3. Descarga el artefacto `d1-backup-...`.
4. Comprueba que termina en `.sql.enc`.
5. Descífralo en una máquina segura:

```bash
openssl enc -d -aes-256-cbc -pbkdf2 \
  -in d1-backup.sql.enc \
  -out d1-backup.sql \
  -pass env:BACKUP_PASSPHRASE
```

## Restaurar un respaldo

Advertencia: esto sobrescribe datos. Hazlo solo con una copia reciente y, si es posible, en una base de prueba.

```bash
# Descifrar
openssl enc -d -aes-256-cbc -pbkdf2 \
  -in d1-backup.sql.enc \
  -out d1-backup.sql \
  -pass env:BACKUP_PASSPHRASE

# Aplicar
npx wrangler d1 execute el-refugio-db --remote --file=d1-backup.sql
```

## Privacidad

Los respaldos contienen mensajes e inscripciones: nombres, correos, teléfonos y notas. Por eso:

- Se suben **cifrados**.
- No se guardan en el repositorio.
- El artefacto se conserva 90 días.
- Solo las personas con acceso al repositorio y la frase pueden abrirlo.
- Si el repositorio sigue público, el cifrado es obligatorio.

## Limitaciones

- GitHub puede desactivar los workflows programados en repositorios públicos tras un periodo de inactividad. Si eso pasa, ejecuta el workflow manualmente o reactívalo.
- El respaldo semanal no sustituye Time Travel: Time Travel es para recuperación rápida; el artefacto es para conservar más de 7 días.
- Para una retención mayor, cambia `retention-days` o guarda los `.enc` en un almacenamiento privado como R2.
