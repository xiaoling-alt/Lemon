'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { OrderPayload, cancelOrder, fetchOrderDetail, mockPayOrder } from '@/lib/api';

function statusText(status: number) {
  if (status === 1) return '待支付';
  if (status === 2) return '已支付';
  if (status === 5) return '已取消';
  return `状态 ${status}`;
}

type PayBanner = { kind: 'success' | 'error' | 'timeout' | 'info'; text: string };

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const justCreated = searchParams.get('created') === '1';

  const [order, setOrder] = useState<OrderPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acting, setActing] = useState(false);
  const [payBanner, setPayBanner] = useState<PayBanner | null>(null);
  const [timeoutTick, setTimeoutTick] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (!params?.id) return;
    let mounted = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchOrderDetail(params.id);
        if (mounted) setOrder(res);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : '订单加载失败');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [params?.id]);

  async function reload() {
    if (!params?.id) return;
    const res = await fetchOrderDetail(params.id);
    setOrder(res);
  }

  async function handlePaySuccess() {
    if (!order) return;
    setPayBanner(null);
    try {
      setActing(true);
      await mockPayOrder(order.id);
      setPayBanner({ kind: 'success', text: '模拟支付成功，订单已标记为已支付。' });
      await reload();
    } catch (e) {
      setPayBanner({
        kind: 'error',
        text: e instanceof Error ? e.message : '支付失败',
      });
    } finally {
      setActing(false);
    }
  }

  async function handlePayFailDemo() {
    if (!order) return;
    setPayBanner(null);
    try {
      setActing(true);
      await mockPayOrder(order.id, { demoFail: true });
    } catch (e) {
      setPayBanner({
        kind: 'error',
        text: e instanceof Error ? e.message : '支付失败',
      });
    } finally {
      setActing(false);
    }
  }

  async function handlePayTimeoutDemo() {
    if (!order) return;
    setPayBanner({ kind: 'info', text: '正在连接支付网关（演示）…' });
    setTimeoutTick(3);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeoutTick((t) => {
        if (t === null || t <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return null;
        }
        return t - 1;
      });
    }, 1000);

    const ctrl = new AbortController();
    const abortTimer = window.setTimeout(() => ctrl.abort(), 2200);

    try {
      setActing(true);
      await mockPayOrder(order.id, { delayMs: 8000 }, ctrl.signal);
      await reload();
      setPayBanner({ kind: 'success', text: '支付成功（本次未触发超时）。' });
    } catch (e) {
      const aborted =
        (e instanceof DOMException && e.name === 'AbortError')
        || (e instanceof Error && (e.name === 'AbortError' || /aborted|AbortError/i.test(e.message)));
      if (aborted) {
        setPayBanner({
          kind: 'timeout',
          text: '等待支付结果超时（演示）：客户端在约 2 秒内未收到网关响应，已主动中断请求。',
        });
      } else {
        setPayBanner({
          kind: 'error',
          text: e instanceof Error ? e.message : '支付异常',
        });
      }
    } finally {
      clearTimeout(abortTimer);
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      setTimeoutTick(null);
      setActing(false);
    }
  }

  async function handleCancel() {
    if (!order) return;
    if (!window.confirm('确定取消该订单？')) return;
    try {
      setActing(true);
      await cancelOrder(order.id);
      await reload();
    } catch (e) {
      setPayBanner({
        kind: 'error',
        text: e instanceof Error ? e.message : '取消失败',
      });
    } finally {
      setActing(false);
    }
  }

  if (loading) {
    return <main className="min-h-screen bg-cream px-6 py-10 text-dark">加载中...</main>;
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-cream px-6 py-10 text-dark">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error || '订单不存在'}</p>
        <Link
          href="/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
        >
          ← 返回订单列表
        </Link>
      </main>
    );
  }

  const bannerClass =
    payBanner?.kind === 'success'
      ? 'border-leaf/40 bg-leaf/10 text-leaf'
      : payBanner?.kind === 'timeout'
        ? 'border-amber-400/50 bg-amber-50 text-amber-900'
        : payBanner?.kind === 'error'
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-dark/15 bg-white text-dark/80';

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
          >
            ← 返回订单列表
          </Link>
        </div>

        {justCreated ? (
          <p className="mb-4 rounded-xl border border-leaf/30 bg-leaf/10 px-4 py-2 text-sm text-leaf">订单已提交成功，可继续支付或查看明细。</p>
        ) : null}

        {payBanner ? (
          <p className={`mb-4 rounded-xl border px-4 py-3 text-sm ${bannerClass}`}>
            {payBanner.text}
            {timeoutTick != null && payBanner.kind === 'info' ? (
              <span className="ml-2 font-mono text-xs">倒计时 {timeoutTick}s</span>
            ) : null}
          </p>
        ) : null}

        <div className="rounded-2xl border border-dark/10 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-dark/50">订单号</p>
              <p className="mt-1 font-mono text-sm">{order.order_no}</p>
              <p className="mt-3 text-lg font-semibold">{statusText(order.status)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-dark/50">应付金额</p>
              <p className="mt-1 text-2xl font-bold text-leaf">¥{Number(order.pay_amount).toFixed(2)}</p>
            </div>
          </div>

          {order.remark ? (
            <p className="mt-4 border-t border-dark/10 pt-4 text-sm text-dark/60">备注：{order.remark}</p>
          ) : null}

          {order.address ? (
            <div className="mt-4 border-t border-dark/10 pt-4">
              <p className="text-xs font-semibold text-dark/50">收货信息</p>
              <p className="mt-2 text-sm">
                {order.address.receiver} {order.address.phone}
                <br />
                {order.address.province}
                {order.address.city}
                {order.address.district}
                {order.address.detail}
              </p>
            </div>
          ) : null}

          <div className="mt-6 border-t border-dark/10 pt-4">
            <p className="text-xs font-semibold text-dark/50">商品明细</p>
            <ul className="mt-3 space-y-2">
              {order.items?.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.product_name} · {item.sku_name} × {item.quantity}
                  </span>
                  <span>¥{Number(item.subtotal).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 space-y-3 border-t border-dark/10 pt-4">
            <p className="text-xs text-dark/50">模拟收银台（演示三条路径）</p>
            {order.status === 1 ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  disabled={acting}
                  onClick={handlePaySuccess}
                  className="rounded-full bg-leaf px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  模拟支付成功
                </button>
                <button
                  type="button"
                  disabled={acting}
                  onClick={handlePayFailDemo}
                  className="rounded-full border border-red-200 bg-red-50 px-5 py-2 text-sm font-semibold text-red-700 disabled:opacity-60"
                >
                  模拟支付失败（演示）
                </button>
                <button
                  type="button"
                  disabled={acting}
                  onClick={handlePayTimeoutDemo}
                  className="rounded-full border border-amber-300 bg-amber-50 px-5 py-2 text-sm font-semibold text-amber-900 disabled:opacity-60"
                >
                  模拟支付超时（演示）
                </button>
                <button
                  type="button"
                  disabled={acting}
                  onClick={handleCancel}
                  className="rounded-full border border-dark/20 px-5 py-2 text-sm disabled:opacity-60"
                >
                  取消订单
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
