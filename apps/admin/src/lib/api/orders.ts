import { apiRequest } from '@/lib/api/client';

export type OrderItemPayload = {
  id: number;
  product_name: string;
  sku_name: string;
  quantity: number;
  subtotal: number | string;
};

export type OrderPayload = {
  id: number;
  order_no: string;
  status: number;
  pay_amount: number | string;
  created_at: string;
  remark?: string | null;
  logistics_company?: string | null;
  logistics_no?: string | null;
  items: OrderItemPayload[];
  address?: {
    receiver: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    detail: string;
  };
};

export type PagedOrdersPayload = {
  list: OrderPayload[];
  total: number;
  page: number;
  pageSize: number;
};

export function fetchOrders(params?: { page?: number; pageSize?: number; status?: number }) {
  const query = new URLSearchParams();
  query.set('page', String(params?.page ?? 1));
  query.set('pageSize', String(params?.pageSize ?? 50));
  if (params?.status !== undefined) query.set('status', String(params.status));
  return apiRequest<PagedOrdersPayload>(`/orders/admin/all?${query.toString()}`);
}

export function fetchOrderDetail(id: number) {
  return apiRequest<OrderPayload>(`/orders/admin/${id}`);
}

export function updateOrderStatus(id: number, status: number) {
  return apiRequest<OrderPayload>(`/orders/admin/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function shipOrder(id: number, body: { logistics_company: string; logistics_no: string }) {
  return apiRequest<OrderPayload>(`/orders/admin/${id}/ship`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function fetchDashboardStats() {
  return apiRequest<{ todayOrders: number; todaySales: number; todayVisitors: number }>(
    '/orders/admin/stats',
  );
}
