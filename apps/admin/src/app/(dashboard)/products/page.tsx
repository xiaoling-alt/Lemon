'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { fetchProducts, type ProductPayload, updateProduct } from '@/lib/api/products';

export default function ProductsPage() {
  const [items, setItems] = useState<ProductPayload[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchProducts({ page: 1, pageSize: 100, q: query, includeInactive: true });
      setItems(res.list);
    } catch (e) {
      setError(e instanceof Error ? e.message : '商品加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        totalStock: (item.skus || []).reduce((sum, sku) => sum + Number(sku.stock || 0), 0),
      })),
    [items],
  );

  async function toggleActive(item: ProductPayload) {
    if (!canWrite) {
      setError('当前角色无权限执行该操作');
      return;
    }
    setBusyId(item.id);
    const nextActive = !item.is_active;
    setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, is_active: nextActive } : p)));
    try {
      await updateProduct(item.id, { is_active: nextActive });
    } catch (e) {
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, is_active: item.is_active } : p)));
      setError(e instanceof Error ? e.message : '更新状态失败');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageTitle title="商品管理" description="已接入真实 API：查询、编辑、上下架可用（operator 只读）。" />
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="text-slate-500">商品总数</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{rows.length}</p>
        </article>
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="text-slate-500">上架商品</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{rows.filter((x) => x.is_active).length}</p>
        </article>
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="text-slate-500">库存总量</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {rows.reduce((sum, x) => sum + Number(x.totalStock || 0), 0)}
          </p>
        </article>
      </div>
      <div className="mb-4 flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="按商品名搜索"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={loadProducts}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            搜索
          </button>
        </div>
        {canWrite ? (
          <Link href="/products/new" className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white">
            新建商品
          </Link>
        ) : (
          <span className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-500">
            只读角色不可新建
          </span>
        )}
      </div>
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">商品名</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">库存</th>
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
                <td className="px-4 py-3">{row.name}</td>
                <td className="px-4 py-3">{row.is_active ? '上架' : '下架'}</td>
                <td className="px-4 py-3">{row.totalStock}</td>
                <td className="px-4 py-3 space-x-3">
                  <Link href={`/products/${row.id}`} className="text-leaf hover:underline">
                    {canWrite ? '编辑' : '查看'}
                  </Link>
                  {canWrite ? (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => toggleActive(row)}
                      className="text-sm text-slate-600 hover:text-slate-900 disabled:opacity-60"
                    >
                      {row.is_active ? '下架' : '上架'}
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">暂无商品</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
