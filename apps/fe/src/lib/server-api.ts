/** RSC / Route Handler 请求 Nest：不走浏览器 localStorage，与 next rewrites 无关 */
export function getInternalApiV1Base(): string {
  const b = (process.env.API_SERVER_INTERNAL || 'http://127.0.0.1:3000').replace(/\/$/, '');
  return `${b}/api/v1`;
}

export async function serverFetchJson<T>(path: string): Promise<T> {
  const p = path.startsWith('/') ? path : `/${path}`;
  const url = `${getInternalApiV1Base()}${p}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    next: { revalidate: 45 },
  });
  const payload = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) {
    const msg = typeof payload.message === 'string' ? payload.message : `请求失败（${res.status}）`;
    throw new Error(msg);
  }
  return payload as T;
}
