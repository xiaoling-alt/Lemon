/**
 * 邮件订阅（仅 localStorage，无后端时用于演示；换设备/清缓存不保留）
 */

const KEY = 'lemon_newsletter_emails_v1';

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmailFormat(raw: string): boolean {
  const s = normalizeEmail(raw);
  if (s.length < 5 || s.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export function loadSubscribedEmails(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter((e): e is string => typeof e === 'string').map((e) => normalizeEmail(e));
  } catch {
    return [];
  }
}

export function subscribeEmail(raw: string): { ok: true; duplicate: boolean } | { ok: false; reason: 'invalid' } {
  if (!isValidEmailFormat(raw)) {
    return { ok: false, reason: 'invalid' };
  }
  const email = normalizeEmail(raw);
  const list = loadSubscribedEmails();
  if (list.includes(email)) {
    return { ok: true, duplicate: true };
  }
  list.push(email);
  localStorage.setItem(KEY, JSON.stringify(list));
  return { ok: true, duplicate: false };
}
