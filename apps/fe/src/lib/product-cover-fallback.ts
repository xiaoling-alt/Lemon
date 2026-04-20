import type { SyntheticEvent } from 'react';

/** Unsplash 等资源 404 或缺失时，按商品分类使用稳定可用的封面（均为 Lemon 电商实拍风格素材） */
export const CATEGORY_COVER_FALLBACK: Record<string, string> = {
  鲜果: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&q=80',
  饮品: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
  零食: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80',
  护肤: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
};

export function fallbackCoverForCategory(category: string): string {
  return CATEGORY_COVER_FALLBACK[category] ?? CATEGORY_COVER_FALLBACK['鲜果'];
}

export function productListCoverSrc(cover: string | undefined | null, category: string): string {
  const c = (cover || '').trim();
  if (!c) return fallbackCoverForCategory(category);
  const normalized = c.toLowerCase();
  if (normalized === 'null' || normalized === 'undefined') return fallbackCoverForCategory(category);
  if (normalized.includes('picsum.photos')) return fallbackCoverForCategory(category);
  if (!/^https?:\/\//i.test(c)) return fallbackCoverForCategory(category);
  return c;
}

export function onProductCoverError(e: SyntheticEvent<HTMLImageElement>, category: string): void {
  const el = e.currentTarget;
  if (el.dataset.coverFallback === '1') return;
  el.dataset.coverFallback = '1';
  const fb = fallbackCoverForCategory(category);
  if (el.src !== fb) el.src = fb;
}

/** 首页首屏大图：与鲜果兜底同图，更高分辨率 */
export const HOME_HERO_FALLBACK =
  'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=1400&q=85';

export function onHomeHeroError(e: SyntheticEvent<HTMLImageElement>): void {
  const el = e.currentTarget;
  if (el.dataset.heroFallback === '1') return;
  el.dataset.heroFallback = '1';
  if (el.src !== HOME_HERO_FALLBACK) el.src = HOME_HERO_FALLBACK;
}
