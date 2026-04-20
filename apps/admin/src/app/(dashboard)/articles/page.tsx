'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { deleteArticle, fetchArticles, type ArticlePayload } from '@/lib/api/articles';

export default function ArticlesPage() {
  const [rows, setRows] = useState<ArticlePayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadRows() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchArticles({ page: 1, pageSize: 50 });
      setRows(res.list || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : '文章加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    loadRows();
  }, []);

  async function handleDelete(id: number) {
    if (!canWrite) {
      setError('当前角色无权限删除');
      return;
    }
    if (!window.confirm('确认删除该文章？')) return;
    try {
      await deleteArticle(id);
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败');
    }
  }

  return (
    <div>
      <PageTitle title="文章管理" description="科普文章 CRUD（真实 API，operator 只读）。" />
      <div className="mb-4 flex justify-end">
        {canWrite ? (
          <Link href="/articles/new" className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white">
            新建文章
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
              <th className="px-4 py-3">标题</th>
              <th className="px-4 py-3">分类</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">加载中...</td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-200">
                <td className="px-4 py-3">{row.title}</td>
                <td className="px-4 py-3">{row.category}</td>
                <td className="px-4 py-3 space-x-3">
                  <Link href={`/articles/${row.id}`} className="text-leaf hover:underline">
                    {canWrite ? '编辑' : '查看'}
                  </Link>
                  {canWrite ? (
                    <button type="button" onClick={() => handleDelete(row.id)} className="text-red-600 hover:underline">
                      删除
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">暂无文章</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
