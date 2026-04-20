'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { fetchOrders, type OrderPayload } from '@/lib/api/orders';

function statusText(status: number) {
  if (status === 1) return '待支付';
  if (status === 2) return '已支付';
  if (status === 3) return '已发货';
  if (status === 5) return '已取消';
  return `状态 ${status}`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderPayload[]>([]);
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadOrders(nextStatus = statusFilter) {
    setLoading(true);
    setError('');
    try {
      const res = await fetchOrders({ page: 1, pageSize: 100, status: nextStatus });
      setOrders(res.list || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : '订单加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(
    () =>
      orders.filter((x) => {
        if (!keyword.trim()) return true;
        return x.order_no.toLowerCase().includes(keyword.trim().toLowerCase());
      }),
    [keyword, orders],
  );

  const counters = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((x) => x.status === 1).length,
      paid: orders.filter((x) => x.status === 2).length,
      shipped: orders.filter((x) => x.status === 3).length,
      cancelled: orders.filter((x) => x.status === 5).length,
    }),
    [orders],
  );

  function pickStatus(status?: number) {
    setStatusFilter(status);
    loadOrders(status);
  }

  return (
    <div>
      <PageTitle title="订单管理" description="已接入真实 API：全站订单列表、详情与状态操作。" />
      <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-5">
        <button type="button" onClick={() => pickStatus(undefined)} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm">
          全部订单 <span className="ml-1 text-slate-500">{counters.all}</span>
        </button>
        <button type="button" onClick={() => pickStatus(1)} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm">
          待支付 <span className="ml-1 text-slate-500">{counters.pending}</span>
        </button>
        <button type="button" onClick={() => pickStatus(2)} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm">
          已支付 <span className="ml-1 text-slate-500">{counters.paid}</span>
        </button>
        <button type="button" onClick={() => pickStatus(3)} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm">
          已发货 <span className="ml-1 text-slate-500">{counters.shipped}</span>
        </button>
        <button type="button" onClick={() => pickStatus(5)} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm">
          已取消 <span className="ml-1 text-slate-500">{counters.cancelled}</span>
        </button>
      </div>
      <div className="mb-4 flex items-center gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="按订单号筛选"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button type="button" onClick={() => loadOrders(statusFilter)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          刷新
        </button>
      </div>
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">订单号</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">金额</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">加载中...</td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-200">
                <td className="px-4 py-3">{row.order_no}</td>
                <td className="px-4 py-3">{statusText(row.status)}</td>
                <td className="px-4 py-3">¥{Number(row.pay_amount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <Link href={`/orders/${row.id}`} className="text-leaf hover:underline">
                    详情 / 状态操作
                  </Link>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">暂无订单</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
