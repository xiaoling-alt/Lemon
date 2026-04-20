'use client';

import { useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { createBanner, deleteBanner, fetchBanners, type BannerPayload, updateBanner } from '@/lib/api/banners';

export default function BannersPage() {
  const [rows, setRows] = useState<BannerPayload[]>([]);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadRows() {
    setError('');
    try {
      const all = await fetchBanners();
      setRows(all);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Banner 加载失败');
    }
  }

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    loadRows();
  }, []);

  async function handleCreate() {
    if (!canWrite) {
      setError('当前角色无权限新建 Banner');
      return;
    }
    if (!title.trim() || !imageUrl.trim()) return;
    try {
      await createBanner({
        title: title.trim(),
        image_url: imageUrl.trim(),
        link_url: linkUrl.trim(),
        position: 'home_top',
        is_active: true,
      });
      setTitle('');
      setImageUrl('');
      setLinkUrl('');
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '新建失败');
    }
  }

  async function toggleActive(item: BannerPayload) {
    if (!canWrite) {
      setError('当前角色无权限更新 Banner');
      return;
    }
    try {
      await updateBanner(item.id, { is_active: !item.is_active });
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '更新失败');
    }
  }

  async function handleDelete(id: number) {
    if (!canWrite) {
      setError('当前角色无权限删除 Banner');
      return;
    }
    if (!window.confirm('确认删除该 Banner？')) return;
    try {
      await deleteBanner(id);
      await loadRows();
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败');
    }
  }

  return (
    <div>
      <PageTitle title="Banner 管理" description="配置首页轮播图、排序与跳转链接（真实 API，operator 只读）。" />
      <div className="mb-4 grid gap-2 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1fr_1fr_120px]">
        <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canWrite} placeholder="标题" className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50" />
        <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} disabled={!canWrite} placeholder="图片 URL" className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50" />
        <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} disabled={!canWrite} placeholder="跳转链接" className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50" />
        <button type="button" onClick={handleCreate} disabled={!canWrite} className="rounded-md bg-leaf px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">新建</button>
      </div>
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">标题</th>
              <th className="px-4 py-3">位置</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id} className="border-t border-slate-200">
                <td className="px-4 py-3">{item.title}</td>
                <td className="px-4 py-3">{item.position}</td>
                <td className="px-4 py-3">{item.is_active ? '启用' : '禁用'}</td>
                <td className="px-4 py-3 space-x-3">
                  {canWrite ? (
                    <>
                      <button type="button" onClick={() => toggleActive(item)} className="text-slate-600 hover:underline">
                        {item.is_active ? '禁用' : '启用'}
                      </button>
                      <button type="button" onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline">删除</button>
                    </>
                  ) : (
                    <span className="text-slate-500">只读</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">暂无 Banner</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
