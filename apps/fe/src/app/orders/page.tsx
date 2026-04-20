'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { OrderPayload, fetchOrders, mockPayOrder } from '@/lib/api';

function statusText(status: number) {
  if (status === 1) return '待支付';
  if (status === 2) return '已支付';
  if (status === 5) return '已取消';
  return `状态 ${status}`;
}

const STATUS_TABS: { label: string; value: string }[] = [
  { label: '全部', value: '' },
  { label: '待支付', value: '1' },
  { label: '已支付', value: '2' },
  { label: '已取消', value: '5' },
];

function OrdersListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get('status') || '';

  const [orders, setOrders] = useState<OrderPayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payingId, setPayingId] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const statusNum =
        statusParam !== '' ? parseInt(statusParam, 10) : undefined;
      const res = await fetchOrders(
        1,
        50,
        statusNum !== undefined && !Number.isNaN(statusNum) ? statusNum : undefined,
      );
      setOrders(res.list);
    } catch (e) {
      setError(e instanceof Error ? e.message : '订单加载失败，请先登录');
    } finally {
      setLoading(false);
    }
  }, [statusParam]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  function setStatusFilter(value: string) {
    const p = new URLSearchParams(searchParams.toString());
    if (value) p.set('status', value);
    else p.delete('status');
    const qs = p.toString();
    router.push(qs ? `/orders?${qs}` : '/orders');
  }

  async function handleMockPay(orderId: number) {
    try {
      setPayingId(orderId);
      await mockPayOrder(orderId);
      await loadOrders();
    } catch (e) {
      alert(e instanceof Error ? e.message : '模拟支付失败');
    } finally {
      setPayingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-display font-bold">我的订单</h1>
          <Link href="/products" className="rounded-full border border-dark/15 px-4 py-2 text-sm hover:border-leaf hover:text-leaf">
            继续购物
          </Link>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-full px-4 py-1.5 text-sm ${
                (tab.value === '' && statusParam === '') || tab.value === statusParam
                  ? 'bg-leaf text-white'
                  : 'bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? <p className="text-sm text-dark/60">加载中...</p> : null}
        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-dark/10 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-dark/55">订单号：{order.order_no}</p>
                  <p className="mt-1 font-semibold">{statusText(order.status)}</p>
                  {order.remark ? (
                    <p className="mt-2 text-xs text-dark/50">备注：{order.remark}</p>
                  ) : null}
                </div>
                <div className="text-right">
                  <p className="text-sm text-dark/55">应付金额</p>
                  <p className="text-xl font-bold text-leaf">¥{Number(order.pay_amount).toFixed(2)}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-dark/10 pt-4">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <p>
                      {item.product_name} · {item.sku_name} × {item.quantity}
                    </p>
                    <p>¥{Number(item.subtotal).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/orders/${order.id}`}
                  className="inline-flex rounded-full border border-dark/15 px-4 py-2 text-sm font-medium hover:border-leaf hover:text-leaf"
                >
                  查看详情
                </Link>
                {order.status === 1 ? (
                  <button
                    type="button"
                    disabled={payingId === order.id}
                    onClick={() => handleMockPay(order.id)}
                    className="rounded-full bg-leaf px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {payingId === order.id ? '支付中...' : '模拟支付'}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>

        {!loading && !orders.length && !error ? (
          <p className="mt-6 text-center text-sm text-dark/50">暂无订单</p>
        ) : null}
      </div>
    </main>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream px-6 py-10 text-dark">加载中...</main>}>
      <OrdersListContent />
    </Suspense>
  );
}
