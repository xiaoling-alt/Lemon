'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { deleteArticle, fetchArticleDetail, updateArticle } from '@/lib/api/articles';

export default function ArticleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadDetail() {
    setLoading(true);
    setError('');
    try {
      const detail = await fetchArticleDetail(id);
      setTitle(detail.title || '');
      setCategory(detail.category || '');
      setCoverImage(detail.cover_image || '');
      setContent(detail.content || '');
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    if (!Number.isNaN(id)) loadDetail();
  }, [id]);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canWrite) {
      setError('当前角色无权限保存');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateArticle(id, {
        title: title.trim(),
        category: category.trim(),
        cover_image: coverImage.trim(),
        content: content.trim(),
      });
      await loadDetail();
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!canWrite) {
      setError('当前角色无权限删除');
      return;
    }
    if (!window.confirm('确认删除该文章？')) return;
    setSaving(true);
    setError('');
    try {
      await deleteArticle(id);
      router.replace('/articles');
    } catch (e) {
      setError(e instanceof Error ? e.message : '删除失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageTitle title={`${canWrite ? '编辑' : '查看'}文章 #${params.id}`} description="已接入真实 API：读取可用；写操作仅 admin。" />
      {loading ? <p className="mb-4 text-sm text-slate-500">加载中...</p> : null}
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <form className="space-y-4 rounded-lg border border-slate-200 p-4" onSubmit={handleSave}>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">文章标题</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">分类</span>
          <input value={category} onChange={(e) => setCategory(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">封面图 URL</span>
          <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">正文</span>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" rows={10} />
        </label>
        <div className="flex gap-2">
          {canWrite ? (
            <>
              <button type="submit" disabled={saving} className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? '保存中...' : '保存'}
              </button>
              <button type="button" disabled={saving} onClick={handleDelete} className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700 disabled:opacity-60">
                删除
              </button>
            </>
          ) : (
            <span className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-500">
              只读角色不可编辑
            </span>
          )}
          <Link href="/articles" className="rounded-md border border-slate-300 px-4 py-2 text-sm">
            返回文章列表
          </Link>
        </div>
      </form>
    </div>
  );
}
