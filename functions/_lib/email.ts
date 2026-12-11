export interface EmailEnv {
  EMAIL_API_TOKEN?: string;
  NOTIFY_EMAIL?: string;
  EMAIL_FROM?: string;
  EMAIL_ACCOUNT_ID?: string;
}

interface EmailField {
  label: string;
  value: string;
}

const DEFAULT_ACCOUNT_ID = 'a261a5753fa779de45cd4b2ca3780617';
const DEFAULT_NOTIFY_EMAIL = 'elrefugiopracticacolectiva@gmail.com';
const DEFAULT_FROM = 'notificaciones@practicacolectivaelrefugio.com';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/**
 * Send an internal notification through Cloudflare Email Service.
 * If the token is not configured, the form still saves successfully and no email is attempted.
 */
export async function notifyAdmin(
  env: EmailEnv,
  subject: string,
  fields: EmailField[],
): Promise<void> {
  if (!env.EMAIL_API_TOKEN) return;

  const accountId = env.EMAIL_ACCOUNT_ID || DEFAULT_ACCOUNT_ID;
  const to = env.NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL;
  const from = env.EMAIL_FROM || DEFAULT_FROM;
  const rows = fields.filter((field) => field.value?.trim());
  const text = rows.map((field) => `${field.label}: ${field.value}`).join('\n');
  const html = `
    <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.5">
      <h2 style="color: #1a3a32">${escapeHtml(subject)}</h2>
      <table style="border-collapse: collapse; width: 100%; max-width: 640px">
        ${rows
          .map(
            (field) => `
          <tr>
            <td style="padding: 8px 12px; border-bottom: 1px solid #eee; font-weight: 700; vertical-align: top; width: 32%">${escapeHtml(field.label)}</td>
            <td style="padding: 8px 12px; border-bottom: 1px solid #eee; white-space: pre-wrap">${escapeHtml(field.value)}</td>
          </tr>`,
          )
          .join('')}
      </table>
      <p style="margin-top: 20px; font-size: 13px; color: #666">
        Aviso automático de practicacolectivaelrefugio.com
      </p>
    </div>`;

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.EMAIL_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to,
          from,
          subject: `[El Refugio] ${subject}`,
          text,
          html,
        }),
      },
    );

    if (!response.ok) {
      const result = (await response.json().catch(() => ({}))) as {
        errors?: { message?: string }[];
      };
      console.error(
        'Email notification failed:',
        response.status,
        result.errors?.[0]?.message ?? 'unknown error',
      );
    }
  } catch (error) {
    console.error('Email notification failed:', error instanceof Error ? error.message : error);
  }
}
