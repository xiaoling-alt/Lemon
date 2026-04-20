import { apiRequest } from '@/lib/api/client';

export type ProductSkuPayload = {
  id: number;
  name: string;
  price: number | string;
  sale_price: number | string;
  stock: number;
  is_active: boolean;
};

export type ProductPayload = {
  id: number;
  name: string;
  category: string;
  cover_image: string;
  images: string[];
  description: string;
  detail: string;
  tags: string[];
  is_active: boolean;
  skus: ProductSkuPayload[];
};

export type PagedProductsPayload = {
  list: ProductPayload[];
  total: number;
  page: number;
  pageSize: number;
};

export type ProductWriteInput = {
  name: string;
  category: string;
  cover_image: string;
  images?: string[];
  description?: string;
  detail?: string;
  is_active?: boolean;
  skus?: {
    id?: number;
    name: string;
    price: number;
    sale_price: number;
    stock: number;
    is_active?: boolean;
  }[];
};

export type ProductPatchInput = Partial<ProductWriteInput>;

export function fetchProducts(params?: {
  page?: number;
  pageSize?: number;
  q?: string;
  includeInactive?: boolean;
}) {
  const query = new URLSearchParams();
  query.set('page', String(params?.page ?? 1));
  query.set('pageSize', String(params?.pageSize ?? 20));
  if (params?.q?.trim()) query.set('q', params.q.trim());
  if (params?.includeInactive) query.set('includeInactive', 'true');
  return apiRequest<PagedProductsPayload>(`/products?${query.toString()}`);
}

export function fetchProductDetail(id: number) {
  return apiRequest<ProductPayload>(`/products/${id}`);
}

export function createProduct(body: ProductWriteInput) {
  return apiRequest<ProductPayload>('/products', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateProduct(id: number, body: ProductPatchInput) {
  return apiRequest<ProductPayload>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function removeProduct(id: number) {
  return apiRequest<{ success: boolean }>(`/products/${id}`, { method: 'DELETE' });
}
