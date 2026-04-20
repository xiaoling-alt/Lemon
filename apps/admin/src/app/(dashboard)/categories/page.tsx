'use client';

import { useEffect, useMemo, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  type CategoryPayload,
  updateCategory,
} from '@/lib/api/categories';

export default function CategoriesPage() {
  const [rows, setRows] = useState<CategoryPayload[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [type, setType] = useState('product');
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadRows() {
    setError('');
    try {
      const all = await fetchCategories();
      setRows(all);
    } catch (e) {
      setError(e instanceof Error ? e.message : '分类加载失败');
    }
  }

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    loadRows();
  }, []);

  const groups = useMemo(
    () => ({
      product: rows.filter((x) => x.type === 'product'),
      article: rows.filter((x) => x.type === 'article'),
    }),
    [rows],
  );

  async function handleCreate() {
    if (!canWrite) {
      setError('当前角色无权限新建分类');
      return;
    }
    if (!name.trim() || !slug.trim()) return;
    try {
      await createCategory({
        name: name.trim(),
        slug: slug.trim(),
        type,
        is_active: true,
      });
      setName('');
      setSlug('');
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '创建失败');
    }
  }

  async function toggleActive(item: CategoryPayload) {
    if (!canWrite) {
      setError('当前角色无权限更新分类');
      return;
    }
    try {
      await updateCategory(item.id, { is_active: !item.is_active });
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '更新失败');
    }
  }

  async function handleDelete(id: number) {
    if (!canWrite) {
      setError('当前角色无权限删除分类');
      return;
    }
    if (!window.confirm('确认删除该分类？')) return;
    try {
      await deleteCategory(id);
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败');
    }
  }

  return (
    <div>
      <PageTitle title="分类管理" description="统一维护商品分类和文章分类（真实 API，operator 只读）。" />
      <div className="mb-4 grid gap-2 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1fr_160px_120px]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!canWrite}
          placeholder="分类名称"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          disabled={!canWrite}
          placeholder="slug"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} disabled={!canWrite} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="product">商品分类</option>
          <option value="article">文章分类</option>
        </select>
        <button type="button" onClick={handleCreate} className="rounded-md bg-leaf px-3 py-2 text-sm font-semibold text-white">
          新建
        </button>
      </div>
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {(['product', 'article'] as const).map((t) => (
          <section key={t} className="rounded-lg border border-slate-200 p-4">
            <h2 className="text-base font-semibold">{t === 'product' ? '商品分类' : '文章分类'}</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {groups[t].map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2">
                  <span>{item.name} ({item.slug})</span>
                  <div className="space-x-2">
                    <button type="button" onClick={() => toggleActive(item)} className="text-slate-600 hover:underline">
                      {item.is_active ? '禁用' : '启用'}
                    </button>
                    <button type="button" onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline">删除</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
