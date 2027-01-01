/**
 * Validates that a dynamic external link uses a safe HTTP/HTTPS scheme.
 * Blocks javascript:, data:, vbscript:, file:, and malformed URLs.
 */
export function getSafeExternalHref(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Defangs a suspicious URL so it can be pasted safely into emails or reports
 * without email clients or chat apps turning it into a clickable link.
 */
export function defangUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/^https:\/\//i, 'hxxps://')
    .replace(/^http:\/\//i, 'hxxp://')
    .replace(/\./g, '[.]');
}
