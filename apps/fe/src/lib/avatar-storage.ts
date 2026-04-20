/**
 * 个人中心头像（仅浏览器 localStorage，可后续与账号接口合并）
 */

const KEY = 'lemon_profile_avatar_v1';
const MAX_DATA_URL_LEN = 450_000; // ~300KB base64 上限，避免撑爆 localStorage

export type ProfileAvatar =
  | { kind: 'emoji'; value: string }
  | { kind: 'dataUrl'; dataUrl: string };

export function loadProfileAvatar(): ProfileAvatar | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<ProfileAvatar>;
    if (o?.kind === 'emoji' && typeof o.value === 'string' && o.value.length <= 8) {
      return { kind: 'emoji', value: o.value };
    }
    if (o?.kind === 'dataUrl' && typeof (o as { dataUrl?: string }).dataUrl === 'string') {
      const dataUrl = (o as { dataUrl: string }).dataUrl;
      if (dataUrl.startsWith('data:image/') && dataUrl.length <= MAX_DATA_URL_LEN) {
        return { kind: 'dataUrl', dataUrl };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** 传入 null 表示恢复默认（清除存储） */
export function saveProfileAvatar(avatar: ProfileAvatar | null): void {
  if (avatar === null) {
    localStorage.removeItem(KEY);
    return;
  }
  if (avatar.kind === 'dataUrl' && avatar.dataUrl.length > MAX_DATA_URL_LEN) {
    return;
  }
  localStorage.setItem(KEY, JSON.stringify(avatar));
}

export async function imageFileToAvatarDataUrl(file: File): Promise<string | null> {
  if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) return null;
  try {
    const bmp = await createImageBitmap(file);
    const max = 192;
    const sw = bmp.width;
    const sh = bmp.height;
    const scale = Math.min(max / sw, max / sh, 1);
    const cw = Math.round(sw * scale);
    const ch = Math.round(sh * scale);
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(bmp, 0, 0, cw, ch);
    bmp.close?.();
    const url = canvas.toDataURL('image/jpeg', 0.85);
    if (url.length > MAX_DATA_URL_LEN) {
      return canvas.toDataURL('image/jpeg', 0.72);
    }
    return url;
  } catch {
    return null;
  }
}
