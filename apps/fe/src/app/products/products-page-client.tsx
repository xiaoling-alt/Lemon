'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { PagedProductsPayload, ProductPayload, fetchCategories } from '@/lib/api';
import { onProductCoverError, productListCoverSrc } from '@/lib/product-cover-fallback';
import { PRODUCT_HOT_KEYWORDS } from '@/lib/product-search-hot';
import { clearSearchHistory, getSearchHistory, pushSearchHistory } from '@/lib/search-history';
import { useCartStore } from '@/stores/cart';

const PAGE_SIZE = 12;

type Props = {
  initial: PagedProductsPayload;
  initialCategoryNames: string[];
};

function ProductsPageInner({ initial, initialCategoryNames }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const addItem = useCartStore((s) => s.addItem);

  const activeCategory = searchParams.get('category') || '';
  const q = searchParams.get('q') || '';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [products, setProducts] = useState<ProductPayload[]>(initial.list);
  const [categories, setCategories] = useState<string[]>(initialCategoryNames);
  const [total, setTotal] = useState(initial.total);
  const [error, setError] = useState('');
  const [addingSkuId, setAddingSkuId] = useState<number | null>(null);
  const [qInput, setQInput] = useState(q);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    setHistory(getSearchHistory());
  }, []);

  useEffect(() => {
    setQInput(q);
  }, [q]);

  useEffect(() => {
    setProducts(initial.list);
    setTotal(initial.total);
    setError('');
  }, [initial.list, initial.total, initial.page, initial.pageSize]);

  useEffect(() => {
    if (initialCategoryNames.length) {
      setCategories(initialCategoryNames);
      return;
    }
    fetchCategories('product')
      .then((res) => setCategories(res.map((item) => item.name)))
      .catch(() => setCategories([]));
  }, [initialCategoryNames]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(total / PAGE_SIZE)),
    [total],
  );

  function buildQuery(next: { category?: string; q?: string; page?: number }) {
    const p = new URLSearchParams();
    const cat = next.category !== undefined ? next.category : activeCategory;
    const qv = next.q !== undefined ? next.q : q;
    const pg = next.page !== undefined ? next.page : page;
    if (cat) p.set('category', cat);
    if (qv.trim()) p.set('q', qv.trim());
    if (pg > 1) p.set('page', String(pg));
    return p.toString();
  }

  function pushProductsQuery(next: { category?: string; q?: string; page?: number }) {
    const qs = buildQuery(next);
    router.push(qs ? `/products?${qs}` : '/products');
  }

  function onCategoryClick(cat: string) {
    pushProductsQuery({ category: cat, page: 1 });
  }

  function applySearchTerm(term: string) {
    const t = term.trim();
    if (t) pushSearchHistory(t);
    setHistory(getSearchHistory());
    setQInput(t);
    pushProductsQuery({ q: t, page: 1 });
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    applySearchTerm(qInput);
  }

  function goPage(next: number) {
    pushProductsQuery({ page: next });
  }

  function clearSearchOnly() {
    setQInput('');
    pushProductsQuery({ q: '', page: 1 });
  }

  function clearAllFilters() {
    setQInput('');
    pushProductsQuery({ category: '', q: '', page: 1 });
  }

  async function handleAddToCart(skuId?: number) {
    if (!skuId) return;
    try {
      setAddingSkuId(skuId);
      await addItem(skuId, 1);
      alert('已加入购物车');
    } catch (e) {
      alert(e instanceof Error ? e.message : '加入购物车失败，请先登录');
    } finally {
      setAddingSkuId(null);
    }
  }

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">商品商城</h1>
            <p className="mt-1 text-sm text-dark/60">
              共 {total} 件在售商品
              {q ? ` · 搜索「${q}」` : ''}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white md:self-start"
          >
            ← 返回首页
          </Link>
        </div>

        <form onSubmit={onSearchSubmit} className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="搜索商品名称或描述"
            className="w-full rounded-full border border-dark/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-leaf sm:max-w-md"
          />
          <button
            type="submit"
            className="rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            搜索
          </button>
        </form>

        <div className="mb-4 space-y-2">
          <p className="text-xs font-semibold text-dark/50">热门搜索</p>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_HOT_KEYWORDS.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => applySearchTerm(word)}
                className="rounded-full border border-dark/10 bg-white px-3 py-1 text-xs text-dark/80 transition hover:border-leaf hover:text-leaf"
              >
                {word}
              </button>
            ))}
          </div>
        </div>

        {history.length > 0 ? (
          <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-dark/10 bg-white px-3 py-2 text-sm">
            <span className="text-xs font-semibold text-dark/50">最近搜索</span>
            {history.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => applySearchTerm(h)}
                className="rounded-full bg-cream px-3 py-1 text-xs text-dark/80 hover:bg-leaf/10"
              >
                {h}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                clearSearchHistory();
                setHistory([]);
              }}
              className="ml-auto text-xs text-red-600 hover:underline"
            >
              清空
            </button>
          </div>
        ) : null}

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onCategoryClick('')}
            className={`rounded-full px-4 py-1.5 text-sm ${activeCategory ? 'bg-white' : 'bg-leaf text-white'}`}
          >
            全部
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryClick(category)}
              className={`rounded-full px-4 py-1.5 text-sm ${activeCategory === category ? 'bg-leaf text-white' : 'bg-white'}`}
            >
              {category}
            </button>
          ))}
        </div>

        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

        {!error && products.length === 0 ? (
          <div className="rounded-2xl border border-dark/10 bg-white px-6 py-14 text-center shadow-sm">
            <p className="text-xl font-display font-bold text-dark">没有该商品</p>
            {q.trim() ? (
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-dark/55">
                没有找到与「<span className="font-medium text-dark">{q}</span>」相关的在售商品，请换个关键词或选择分类浏览。
              </p>
            ) : activeCategory ? (
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-dark/55">
                「<span className="font-medium text-dark">{activeCategory}</span>」分类下暂时没有商品。
              </p>
            ) : (
              <p className="mt-3 text-sm text-dark/55">暂时没有在售商品。</p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {q.trim() ? (
                <button
                  type="button"
                  onClick={clearSearchOnly}
                  className="rounded-full border border-dark/15 bg-white px-5 py-2 text-sm font-medium hover:border-leaf hover:text-leaf"
                >
                  清除搜索
                </button>
              ) : null}
              {(q.trim() || activeCategory) ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-full bg-leaf px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
                >
                  查看全部商品
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const firstSku = product.skus?.find((sku) => sku.is_active);
              return (
                <article key={product.id} className="overflow-hidden rounded-3xl border border-dark/10 bg-white shadow-sm">
                  <Link href={`/products/${product.id}`}>
                    <img
                      src={productListCoverSrc(product.cover_image, product.category)}
                      alt={product.name}
                      className="h-52 w-full object-cover"
                      onError={(e) => onProductCoverError(e, product.category)}
                    />
                  </Link>
                  <div className="space-y-3 p-5">
                    <p className="inline-flex rounded-full bg-leaf/10 px-3 py-1 text-xs text-leaf">{product.category}</p>
                    <Link href={`/products/${product.id}`} className="block text-lg font-semibold hover:text-leaf">
                      {product.name}
                    </Link>
                    <p className="line-clamp-2 text-sm text-dark/60">{product.description || '新鲜直采，品质保障。'}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-leaf">
                        ¥{firstSku ? Number(firstSku.sale_price).toFixed(2) : '--'}
                      </span>
                      <button
                        type="button"
                        disabled={!firstSku || addingSkuId === firstSku.id}
                        onClick={() => handleAddToCart(firstSku?.id)}
                        className="rounded-full bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                      >
                        {addingSkuId === firstSku?.id ? '加入中...' : '加入购物车'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {total > 0 ? (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => goPage(page - 1)}
              disabled={page <= 1}
              className="rounded-full border border-dark/15 bg-white px-4 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              上一页
            </button>
            <span className="text-sm text-dark/70">
              第 {page} / {totalPages} 页
            </span>
            <button
              type="button"
              onClick={() => goPage(page + 1)}
              disabled={page >= totalPages}
              className="rounded-full border border-dark/15 bg-white px-4 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              下一页
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default function ProductsPageClient(props: Props) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream px-6 py-10 text-dark">加载中...</main>}>
      <ProductsPageInner {...props} />
    </Suspense>
  );
}
