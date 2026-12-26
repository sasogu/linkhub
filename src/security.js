// Los enlaces pueden venir de un archivo importado o de Dropbox: no son de confianza.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// Se bloquean solo los esquemas que pueden ejecutar contenido: los enlaces a apps (obsidian:, tg:, file:...) son legítimos
const BLOCKED_PROTOCOLS = new Set(['javascript:', 'vbscript:', 'data:', 'blob:', 'filesystem:']);

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
}

// Devuelve la URL sin espacios alrededor, o null si está vacía, no es válida o su esquema está bloqueado.
export function safeUrl(value) {
  const url = String(value ?? '').trim();
  if (!url) return null;
  try {
    // La base permite conservar enlaces antiguos guardados sin esquema
    return BLOCKED_PROTOCOLS.has(new URL(url, 'https://base.invalid/').protocol) ? null : url;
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
