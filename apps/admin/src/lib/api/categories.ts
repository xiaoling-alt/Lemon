import { apiRequest } from '@/lib/api/client';

export type CategoryPayload = {
  id: number;
  name: string;
  slug: string;
  type: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
};

export type CategoryWriteInput = {
  name: string;
  slug: string;
  type: string;
  icon?: string;
  sort_order?: number;
  is_active?: boolean;
};

export function fetchCategories(type?: string) {
  const query = new URLSearchParams();
  query.set('includeInactive', 'true');
  if (type) query.set('type', type);
  return apiRequest<CategoryPayload[]>(`/categories?${query.toString()}`);
}

export function createCategory(body: CategoryWriteInput) {
  return apiRequest<CategoryPayload>('/categories', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateCategory(id: number, body: Partial<CategoryWriteInput>) {
  return apiRequest<CategoryPayload>(`/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteCategory(id: number) {
  return apiRequest<{ success: boolean }>(`/categories/${id}`, { method: 'DELETE' });
}
