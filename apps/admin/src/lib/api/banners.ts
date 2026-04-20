import { apiRequest } from '@/lib/api/client';

export type BannerPayload = {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  position: string;
  sort_order: number;
  is_active: boolean;
};

export type BannerWriteInput = {
  title: string;
  image_url: string;
  link_url?: string;
  position?: string;
  sort_order?: number;
  is_active?: boolean;
};

export function fetchBanners(position?: string) {
  const query = new URLSearchParams();
  query.set('includeInactive', 'true');
  if (position?.trim()) query.set('position', position.trim());
  return apiRequest<BannerPayload[]>(`/banners?${query.toString()}`);
}

export function createBanner(body: BannerWriteInput) {
  return apiRequest<BannerPayload>('/banners', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateBanner(id: number, body: Partial<BannerWriteInput>) {
  return apiRequest<BannerPayload>(`/banners/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteBanner(id: number) {
  return apiRequest<{ success: boolean }>(`/banners/${id}`, { method: 'DELETE' });
}
