'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { fetchOrderDetail, shipOrder, type OrderPayload, updateOrderStatus } from '@/lib/api/orders';

function statusText(status: number) {
  if (status === 1) return '待支付';
  if (status === 2) return '已支付';
  if (status === 3) return '已发货';
  if (status === 5) return '已取消';
  return `状态 ${status}`;
}

export default function OrderDetailAdminPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [order, setOrder] = useState<OrderPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState('');
  const [logisticsCompany, setLogisticsCompany] = useState('');
  const [logisticsNo, setLogisticsNo] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadDetail() {
    setLoading(true);
    setError('');
    try {
      const detail = await fetchOrderDetail(id);
      setOrder(detail);
      setLogisticsCompany(detail.logistics_company || '');
      setLogisticsNo(detail.logistics_no || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : '订单详情加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    if (!Number.isNaN(id)) loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleMarkPaid() {
    if (!order) return;
    if (!canWrite) {
      setError('当前角色无权限操作订单状态');
      return;
    }
    setActing(true);
    setError('');
    try {
      await updateOrderStatus(order.id, 2);
      await loadDetail();
    } catch (e) {
      setError(e instanceof Error ? e.message : '操作失败');
    } finally {
      setActing(false);
    }
  }

  async function handleCancel() {
    if (!order) return;
    if (!canWrite) {
      setError('当前角色无权限取消订单');
      return;
    }
    if (!window.confirm('确定取消该订单吗？')) return;
    setActing(true);
    setError('');
    try {
      await updateOrderStatus(order.id, 5);
      await loadDetail();
    } catch (e) {
      setError(e instanceof Error ? e.message : '取消失败');
    } finally {
      setActing(false);
    }
  }

  async function handleShip() {
    if (!order) return;
    if (!canWrite) {
      setError('当前角色无权限发货');
      return;
    }
    setActing(true);
    setError('');
    try {
      await shipOrder(order.id, {
        logistics_company: logisticsCompany,
        logistics_no: logisticsNo,
      });
      await loadDetail();
    } catch (e) {
      setError(e instanceof Error ? e.message : '发货失败');
    } finally {
      setActing(false);
    }
  }

  return (
    <div>
      <PageTitle title={`订单详情 #${params.id}`} description="已接入真实 API：详情可查看；状态/发货仅 admin。"/>
      {loading ? <p className="mb-4 text-sm text-slate-500">加载中...</p> : null}
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="space-y-3 rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
        <p>订单状态：{order ? statusText(order.status) : '-'}</p>
        <p>订单号：{order?.order_no || '-'}</p>
        <p>应付金额：{order ? `¥${Number(order.pay_amount).toFixed(2)}` : '-'}</p>
        <label className="block">
          <span className="mb-1 block text-slate-600">物流公司</span>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="例如：顺丰速运"
            value={logisticsCompany}
            onChange={(e) => setLogisticsCompany(e.target.value)}
            disabled={!canWrite}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-slate-600">物流单号</span>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="输入运单号"
            value={logisticsNo}
            onChange={(e) => setLogisticsNo(e.target.value)}
            disabled={!canWrite}
          />
        </label>
        <div className="border-t border-slate-200 pt-3">
          <p className="mb-2 text-xs font-semibold text-slate-500">商品明细</p>
          <ul className="space-y-1">
            {(order?.items || []).map((item) => (
              <li key={item.id}>
                {item.product_name} · {item.sku_name} × {item.quantity}（¥{Number(item.subtotal).toFixed(2)}）
              </li>
            ))}
          </ul>
        </div>
        <div className="flex gap-2">
          {canWrite ? (
            <>
              <button
                type="button"
                disabled={acting || !order || order.status !== 1}
                onClick={handleMarkPaid}
                className="rounded-md bg-leaf px-4 py-2 font-semibold text-white disabled:opacity-60"
              >
                标记已支付
              </button>
              <button
                type="button"
                disabled={acting || !order || order.status !== 1}
                onClick={handleCancel}
                className="rounded-md border border-slate-300 px-4 py-2 disabled:opacity-60"
              >
                取消订单
              </button>
              <button
                type="button"
                disabled={acting || !order || order.status !== 2}
                onClick={handleShip}
                className="rounded-md border border-slate-300 px-4 py-2 disabled:opacity-60"
              >
                标记发货
              </button>
            </>
          ) : (
            <span className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-500">
              只读角色不可操作
            </span>
          )}
          <Link href="/orders" className="rounded-md border border-slate-300 px-4 py-2">
            返回订单列表
          </Link>
        </div>
      </div>
    </div>
  );
}
