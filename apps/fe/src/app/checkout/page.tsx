'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { AddressPayload, createOrder, fetchAddresses } from '@/lib/api';
import { getCartLineUnitPrice } from '@/lib/bundle-cart';
import { useCartStore } from '@/stores/cart';

function parseIdsParam(raw: string | null): number[] {
  if (!raw?.trim()) return [];
  return raw
    .split(',')
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => !Number.isNaN(n));
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loadCart = useCartStore((s) => s.loadCart);
  const cartItems = useCartStore((s) => s.items);

  const idList = useMemo(() => parseIdsParam(searchParams.get('ids')), [searchParams]);

  const items = useMemo(() => {
    const idSet = new Set(idList);
    // API 可能把 bigint 主键序列化成字符串，与 URL 里解析出的 number 比较会失败
    return idList.length > 0
      ? cartItems.filter((c) => idSet.has(Number(c.id)))
      : cartItems;
  }, [cartItems, idList]);

  const [addresses, setAddresses] = useState<AddressPayload[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState(0);
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function boot() {
      setLoading(true);
      setError('');
      try {
        await useCartStore.getState().loadCart();
        const addrRes = await fetchAddresses();
        if (!mounted) return;
        setAddresses(addrRes);
        const def = addrRes.find((a) => a.is_default) || addrRes[0];
        setSelectedAddressId(def?.id || 0);
      } catch (e) {
        if (mounted) {
          setError(e instanceof Error ? e.message : '加载失败，请先登录');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void boot();
    return () => {
      mounted = false;
    };
  }, []);

  const lineError = useMemo(() => {
    if (loading) return '';
    if (!items.length) return '没有可结算的商品，请返回购物车选择。';
    return '';
  }, [items.length, loading]);

  const total = useMemo(
    () => items.reduce((s, i) => s + getCartLineUnitPrice(i) * i.quantity, 0),
    [items],
  );

  async function handleSubmit() {
    if (!selectedAddressId) {
      alert('请选择收货地址');
      return;
    }
    if (!items.length) return;
    const cartIds = items.map((i) => Number(i.id));
    try {
      setSubmitting(true);
      const order = await createOrder(selectedAddressId, remark, cartIds.length ? cartIds : undefined);
      await loadCart();
      router.replace(`/orders/${order.id}?created=1`);
    } catch (e) {
      alert(e instanceof Error ? e.message : '提交订单失败');
    } finally {
      setSubmitting(false);
    }
  }

  const showError = error || lineError;

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-display font-bold">确认订单</h1>
          <div className="flex gap-3 text-sm">
            <Link href="/account/addresses" className="text-leaf hover:underline">
              管理地址
            </Link>
            <Link href="/cart" className="text-leaf hover:underline">
              返回购物车
            </Link>
          </div>
        </div>

        {loading ? <p className="text-sm text-dark/60">加载中...</p> : null}
        {showError ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{showError}</p> : null}

        {!loading && items.length > 0 ? (
          <>
            <section className="mt-6 rounded-2xl border border-dark/10 bg-white p-5">
              <h2 className="text-sm font-semibold text-dark/70">商品清单</h2>
              <ul className="mt-3 space-y-3">
                {items.map((item) => {
                  const u = getCartLineUnitPrice(item);
                  return (
                    <li key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.sku.product.name} · {item.sku.name} × {item.quantity}
                      </span>
                      <span className="font-medium text-leaf">¥{(u * item.quantity).toFixed(2)}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 border-t border-dark/10 pt-3 text-right text-lg">
                应付合计：<span className="font-bold text-leaf">¥{total.toFixed(2)}</span>
              </p>
            </section>

            <section className="mt-6 rounded-2xl border border-dark/10 bg-white p-5">
              <h2 className="text-sm font-semibold text-dark/70">收货地址</h2>
              <select
                value={selectedAddressId}
                onChange={(e) => setSelectedAddressId(Number(e.target.value))}
                className="mt-2 w-full rounded-xl border border-dark/15 px-3 py-2.5 text-sm"
              >
                <option value={0}>请选择地址</option>
                {addresses.map((addr) => (
                  <option key={addr.id} value={addr.id}>
                    {addr.receiver} {addr.phone} — {addr.province}
                    {addr.city}
                    {addr.district}
                    {addr.detail}
                  </option>
                ))}
              </select>
            </section>

            <section className="mt-6 rounded-2xl border border-dark/10 bg-white p-5">
              <h2 className="text-sm font-semibold text-dark/70">订单备注（选填）</h2>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value.slice(0, 500))}
                rows={3}
                placeholder="例如：放门口、周末配送等"
                className="mt-2 w-full rounded-xl border border-dark/15 px-3 py-2.5 text-sm outline-none focus:border-leaf"
              />
            </section>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !selectedAddressId}
              className="mt-8 w-full rounded-full bg-leaf py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? '提交中...' : '提交订单'}
            </button>
          </>
        ) : null}
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream px-6 py-10 text-dark">加载中...</main>}>
      <CheckoutContent />
    </Suspense>
  );
}
