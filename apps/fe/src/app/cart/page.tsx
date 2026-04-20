'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { CartItemPayload } from '@/lib/api';
import {
  getCartLineUnitPrice,
  isCartLineListPrice,
  partitionCartItemsByBundle,
} from '@/lib/bundle-cart';
import { onProductCoverError, productListCoverSrc } from '@/lib/product-cover-fallback';
import { useCartStore } from '@/stores/cart';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const loading = useCartStore((s) => s.loading);
  const error = useCartStore((s) => s.error);
  const loadCart = useCartStore((s) => s.loadCart);
  const setLineQuantity = useCartStore((s) => s.setLineQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const removeLines = useCartStore((s) => s.removeLines);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  useEffect(() => {
    setSelectedIds(new Set(items.map((i) => Number(i.id))));
  }, [items]);

  const { bundleSections, rest } = useMemo(() => partitionCartItemsByBundle(items), [items]);

  const allSelected = useMemo(
    () => items.length > 0 && selectedIds.size === items.length,
    [items.length, selectedIds.size],
  );

  const selectedTotal = useMemo(() => {
    return items
      .filter((item) => selectedIds.has(Number(item.id)))
      .reduce((sum, item) => sum + getCartLineUnitPrice(item) * item.quantity, 0);
  }, [items, selectedIds]);

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((i) => Number(i.id))));
    }
  }

  function toggleOne(id: number | string) {
    const n = Number(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }

  async function changeQuantity(itemId: number | string, nextQty: number) {
    if (nextQty <= 0) return;
    await setLineQuantity(Number(itemId), nextQty);
  }

  async function handleDelete(itemId: number | string) {
    await removeLine(Number(itemId));
  }

  async function handleDeleteSelected() {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    await removeLines(ids);
  }

  const checkoutHref =
    selectedIds.size > 0
      ? `/checkout?ids=${Array.from(selectedIds)
          .map((id) => encodeURIComponent(String(id)))
          .join(',')}`
      : '/checkout';

  function renderRow(item: CartItemPayload) {
    const unit = getCartLineUnitPrice(item);
    const listMode = isCartLineListPrice(item);
    const inBundle = Boolean(item.bundle_group_id);
    return (
      <article key={item.id} className="rounded-2xl border border-dark/10 bg-white p-4">
        <div className="flex items-center gap-4">
          <input
            type="checkbox"
            checked={selectedIds.has(Number(item.id))}
            onChange={() => toggleOne(item.id)}
            className="h-4 w-4 shrink-0 rounded border-dark/30"
          />
          <img
            src={productListCoverSrc(item.sku.product.cover_image, item.sku.product.category)}
            alt={item.sku.product.name}
            className="h-20 w-20 rounded-xl object-cover"
            onError={(e) => onProductCoverError(e, item.sku.product.category)}
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{item.sku.product.name}</p>
            <p className="mt-1 text-xs text-dark/55">规格：{item.sku.name}</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              {listMode ? (
                <>
                  <span className="text-sm font-semibold text-leaf">¥{unit.toFixed(2)}</span>
                  <span className="text-xs text-dark/45">
                    {inBundle ? '已调整组合，按原价' : '按原价'}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-sm font-semibold text-leaf">¥{Number(item.sku.sale_price).toFixed(2)}</span>
                  <span className="text-xs text-dark/35 line-through">¥{Number(item.sku.price).toFixed(2)}</span>
                  {inBundle ? (
                    <span className="text-xs font-medium text-leaf/90">组合价（活动价）</span>
                  ) : null}
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeQuantity(item.id, item.quantity - 1)}
              className="h-8 w-8 rounded-full border"
            >
              -
            </button>
            <span className="w-8 text-center">{item.quantity}</span>
            <button
              type="button"
              onClick={() => changeQuantity(item.id, item.quantity + 1)}
              className="h-8 w-8 rounded-full border"
            >
              +
            </button>
          </div>
          <button type="button" onClick={() => handleDelete(item.id)} className="shrink-0 text-sm text-red-500 hover:underline">
            删除
          </button>
        </div>
      </article>
    );
  }

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-display font-bold">我的购物车</h1>
          <Link href="/products" className="rounded-full border border-dark/15 px-4 py-2 text-sm hover:border-leaf hover:text-leaf">
            去逛商品
          </Link>
        </div>

        {loading ? <p className="text-sm text-dark/60">加载中...</p> : null}
        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

        {!loading && !items.length ? (
          <div className="rounded-2xl border border-dark/10 bg-white p-8 text-center">
            <p className="text-dark/70">购物车还是空的，去挑点新鲜柠檬吧。</p>
            <Link href="/products" className="mt-4 inline-block text-sm font-semibold text-leaf hover:underline">
              去商品列表
            </Link>
          </div>
        ) : null}

        {items.length > 0 ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dark/10 bg-white px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-4 w-4 rounded border-dark/30" />
              <span>全选</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-dark/60">
                已选 {selectedIds.size} 件 · 小计{' '}
                <span className="font-semibold text-leaf">¥{selectedTotal.toFixed(2)}</span>
              </span>
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={!selectedIds.size}
                className="text-sm text-red-600 hover:underline disabled:opacity-40"
              >
                删除所选
              </button>
              <Link
                href={checkoutHref}
                className={`rounded-full px-5 py-2 text-sm font-semibold text-white transition ${
                  selectedIds.size ? 'bg-leaf hover:opacity-90' : 'cursor-not-allowed bg-dark/30 pointer-events-none'
                }`}
              >
                去结算
              </Link>
            </div>
          </div>
        ) : null}

        <div className="space-y-8">
          {bundleSections.map((section) => (
            <section key={section.instanceId}>
              <div className="mb-3 flex items-center gap-2">
                <span className="rounded-full bg-leaf/15 px-3 py-1 text-xs font-semibold text-leaf">热销组合</span>
                <h2 className="text-sm font-semibold text-dark/80">{section.title}</h2>
                <span className="text-xs text-dark/45">
                  （未改组合内容按活动价；改数量或删商品后按原价）
                </span>
              </div>
              <div className="space-y-4">{section.items.map((item) => renderRow(item))}</div>
            </section>
          ))}

          {rest.length > 0 ? (
            <section>
              {bundleSections.length > 0 ? (
                <h2 className="mb-3 text-sm font-semibold text-dark/70">其他商品</h2>
              ) : null}
              <div className="space-y-4">{rest.map((item) => renderRow(item))}</div>
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
