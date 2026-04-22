import { clearAuth } from '@/lib/auth-storage';

/** 浏览器未配置 NEXT_PUBLIC 时走同源 /api/v1，由 next.config.js rewrite 到 Nest，避免 127.0.0.1 与 localhost 混用导致 Failed to fetch */
function getApiBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/api/v1`;
  }
  return (process.env.API_SERVER_INTERNAL || 'http://127.0.0.1:3000').replace(/\/$/, '') + '/api/v1';
}

type ApiErrorPayload = {
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

export type AuthPayload = {
  token: string;
  user: Record<string, unknown>;
};

export type BannerPayload = {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  position: string;
  sort_order: number;
};

export type CategoryPayload = {
  id: number;
  name: string;
  slug: string;
  type: string;
  icon: string;
  sort_order: number;
};

export type ProductSkuPayload = {
  id: number;
  product_id: number;
  name: string;
  price: number | string;
  sale_price: number | string;
  stock: number;
  specs: Record<string, unknown>;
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
  sales_count: number;
  rating: number | string;
  is_active: boolean;
  skus: ProductSkuPayload[];
};

export type ArticlePayload = {
  id: number;
  title: string;
  category: string;
  cover_image: string;
  content: string;
  author: string;
  tags: string[];
  views_count: number;
  likes_count: number;
  published_at: string;
};

/** sale=活动价；list=原价。组合未改快照为 sale，改动后为 list */
export type CartPriceMode = 'sale' | 'list';

export type CartItemPayload = {
  /** 后端 bigint 序列化后可能是 string */
  id: number | string;
  user_id: number;
  sku_id: number;
  quantity: number;
  price_mode?: CartPriceMode;
  bundle_group_id?: string | null;
  bundle_title?: string | null;
  bundle_manifest?: { lines: { sku_id: number; quantity: number }[] } | null;
  sku: ProductSkuPayload & { product: ProductPayload };
};

export type AddressPayload = {
  id: number;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  is_default: boolean;
};

export type OrderItemPayload = {
  id: number;
  sku_id: number;
  product_name: string;
  sku_name: string;
  cover_image: string;
  price: number | string;
  quantity: number;
  subtotal: number | string;
};

export type OrderPayload = {
  id: number;
  order_no: string;
  status: number;
  total_amount: number | string;
  pay_amount: number | string;
  created_at: string;
  remark?: string | null;
  items: OrderItemPayload[];
  address?: AddressPayload;
};

export type PagedProductsPayload = {
  list: ProductPayload[];
  total: number;
  page: number;
  pageSize: number;
};

export type PagedOrdersPayload = {
  list: OrderPayload[];
  total: number;
  page: number;
  pageSize: number;
};

export type CommentNodePayload = {
  id: number;
  scope: 'product' | 'article' | 'service';
  entity_id: string;
  user_id: number;
  parent_id: number | null;
  text: string;
  like_count: number;
  author: string;
  created_at: string;
  replies: CommentNodePayload[];
  liked?: boolean;
};

function normalizeError(payload: ApiErrorPayload, fallback: string): string {
  if (Array.isArray(payload.message)) {
    return payload.message.join('；');
  }
  if (typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message;
  }
  if (typeof payload.error === 'string' && payload.error.trim()) {
    return payload.error;
  }
  return fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('lemon_token') || '' : '';

  const base = getApiBaseUrl();
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers || {}),
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg === 'Failed to fetch' || e instanceof TypeError) {
      throw new Error(
        '无法连接接口（Failed to fetch）。请确认已在仓库根目录运行 pnpm dev；若 apps/fe/.env.local 里写了 NEXT_PUBLIC_API_BASE_URL，请改为与当前访问前端的域名一致，或删除该项以使用同源 /api/v1 代理。',
      );
    }
    throw e instanceof Error ? e : new Error('网络异常');
  }

  const payload = (await res.json().catch(() => ({}))) as ApiErrorPayload | T;

  if (!res.ok) {
    if (
      res.status === 401
      && typeof window !== 'undefined'
      && !path.startsWith('/auth/')
    ) {
      const pathname = window.location.pathname;
      if (!pathname.startsWith('/login') && !pathname.startsWith('/register')) {
        clearAuth();
        const returnUrl = encodeURIComponent(`${pathname}${window.location.search}`);
        window.location.assign(`/login?returnUrl=${returnUrl}`);
      }
    }
    throw new Error(normalizeError(payload as ApiErrorPayload, `请求失败（${res.status}）`));
  }

  return payload as T;
}

export function loginByPhone(phone: string, password: string) {
  return request<AuthPayload>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
}

export function registerByPhone(phone: string, password: string, nickname: string) {
  return request<AuthPayload>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ phone, password, nickname }),
  });
}

export function fetchBanners(position = 'home_top') {
  return request<BannerPayload[]>(`/banners?position=${encodeURIComponent(position)}`);
}

export function fetchCategories(type = 'product') {
  return request<CategoryPayload[]>(`/categories?type=${encodeURIComponent(type)}`);
}

export function fetchProducts(
  category?: string,
  options?: { q?: string; page?: number; pageSize?: number },
) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (options?.q?.trim()) params.set('q', options.q.trim());
  params.set('page', String(options?.page ?? 1));
  params.set('pageSize', String(options?.pageSize ?? 12));
  const qs = params.toString();
  return request<PagedProductsPayload>(`/products?${qs}`);
}

export function fetchProductDetail(id: number | string) {
  return request<ProductPayload>(`/products/${id}`);
}

export function fetchHotProducts(limit = 8) {
  return request<ProductPayload[]>(`/products/hot?limit=${encodeURIComponent(String(limit))}`);
}

export function fetchArticles(
  category?: string,
  page = 1,
  pageSize = 10,
  sortBy: 'latest' | 'hot' = 'latest',
) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  params.set('sort', sortBy);
  return request<{ list: ArticlePayload[]; total: number; page: number; pageSize: number }>(
    `/articles?${params.toString()}`,
  );
}

export function fetchArticleDetail(id: number | string) {
  return request<ArticlePayload>(`/articles/${id}`);
}

export function increaseArticleViews(id: number | string) {
  return request<ArticlePayload>(`/articles/${id}/view`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export function fetchCartItems() {
  return request<CartItemPayload[]>('/cart');
}

export function addCartItem(sku_id: number, quantity = 1) {
  return request<CartItemPayload>('/cart', {
    method: 'POST',
    body: JSON.stringify({ sku_id, quantity }),
  });
}

/** 热销组合：服务端写入快照；初始为组合活动价，改动组合内商品后切换为原价 */
export function addCartBundle(body: {
  bundle_title: string;
  lines: { sku_id: number; quantity: number }[];
}) {
  return request<CartItemPayload[]>('/cart/bundle', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateCartItemQuantity(id: number, quantity: number) {
  return request<CartItemPayload>(`/cart/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(id: number) {
  return request(`/cart/${id}`, { method: 'DELETE' });
}

export function fetchAddresses() {
  return request<AddressPayload[]>('/addresses');
}

export type AddressWriteInput = {
  receiver: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  is_default?: boolean;
};

export function createAddress(body: AddressWriteInput) {
  return request<AddressPayload>('/addresses', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateAddress(id: number, body: Partial<AddressWriteInput>) {
  return request<AddressPayload>(`/addresses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteAddress(id: number) {
  return request<{ ok: boolean }>(`/addresses/${id}`, { method: 'DELETE' });
}

export function changePassword(current_password: string, new_password: string) {
  return request<{ ok: boolean }>('/auth/password', {
    method: 'PATCH',
    body: JSON.stringify({ current_password, new_password }),
  });
}

export function updateProfile(nickname: string) {
  return request<Record<string, unknown>>('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify({ nickname }),
  });
}

export function createOrder(address_id: number, remark?: string, cart_item_ids?: number[]) {
  const body: { address_id: number; remark?: string; cart_item_ids?: number[] } = { address_id };
  if (remark?.trim()) body.remark = remark.trim().slice(0, 500);
  if (cart_item_ids?.length) body.cart_item_ids = cart_item_ids;
  return request<OrderPayload>('/orders', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function fetchOrders(page = 1, pageSize = 10, status?: number) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  if (status !== undefined && !Number.isNaN(status)) params.set('status', String(status));
  return request<PagedOrdersPayload>(`/orders?${params.toString()}`);
}

export function fetchOrderDetail(id: number | string) {
  return request<OrderPayload>(`/orders/${id}`);
}

export function mockPayOrder(
  id: number,
  opts?: { demoFail?: boolean; delayMs?: number },
  signal?: AbortSignal,
) {
  return request<OrderPayload>(`/orders/${id}/pay`, {
    method: 'POST',
    body: JSON.stringify({
      demo_fail: !!opts?.demoFail,
      delay_ms: opts?.delayMs ?? 0,
    }),
    signal,
  });
}

export function cancelOrder(id: number) {
  return request<OrderPayload>(`/orders/${id}/cancel`, { method: 'PATCH' });
}

export function reportVisit(visitor_id: string, path: string) {
  return request<{ success: boolean }>('/analytics/visit', {
    method: 'POST',
    body: JSON.stringify({ visitor_id, path }),
  });
}

export function fetchEntityComments(scope: 'product' | 'article' | 'service', entityId: string) {
  const params = new URLSearchParams();
  params.set('scope', scope);
  params.set('entity_id', entityId);
  return request<CommentNodePayload[]>(`/comments?${params.toString()}`);
}

export function createEntityComment(body: {
  scope: 'product' | 'article' | 'service';
  entity_id: string;
  text: string;
  parent_id?: number;
}) {
  return request<CommentNodePayload>('/comments', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function toggleEntityCommentLike(commentId: number) {
  return request<{ liked: boolean; like_count: number }>(`/comments/${commentId}/like`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
