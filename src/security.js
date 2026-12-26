// Los enlaces pueden venir de un archivo importado o de Dropbox: no son de confianza.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'ftp:', 'mailto:', 'tel:']);

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
}

// Devuelve la URL tal cual si su esquema es seguro; si no (javascript:, data:...), null.
export function safeUrl(value) {
  const url = String(value ?? '').trim();
  if (!url) return null;
  try {
    // La base permite conservar enlaces antiguos guardados sin esquema
    return SAFE_PROTOCOLS.has(new URL(url, 'https://base.invalid/').protocol) ? url : null;
  } catch {
    return null;
  }
}

// Quita de la URL los parámetros de retorno de OAuth
export function stripOAuthParams(href) {
  const url = new URL(href);
  ['code', 'state', 'error', 'error_description'].forEach(p => url.searchParams.delete(p));
  return url.toString();
}
