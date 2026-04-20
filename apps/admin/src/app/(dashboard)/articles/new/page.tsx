'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { createArticle } from '@/lib/api/articles';

export default function NewArticlePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('百科');
  const [coverImage, setCoverImage] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canWrite) {
      setError('当前角色无权限新建文章');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const created = await createArticle({
        title: title.trim(),
        category: category.trim(),
        cover_image: coverImage.trim(),
        content: content.trim(),
        is_published: true,
      });
      router.replace(`/articles/${created.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : '创建失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageTitle title="新建文章" description="输入标题、分类、封面与正文内容。" />
      {!canWrite ? (
        <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          当前角色为只读（operator），无权限新建文章。
        </p>
      ) : null}
      <form className="space-y-4 rounded-lg border border-slate-200 p-4" onSubmit={handleSubmit}>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">文章标题</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="输入文章标题"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">分类</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="例如：百科"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">封面图 URL</span>
          <input
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="https://..."
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">正文</span>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            rows={8}
            placeholder="输入正文..."
          />
        </label>
        {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? '发布中...' : '发布'}</button>
          <Link href="/articles" className="rounded-md border border-slate-300 px-4 py-2 text-sm">返回列表</Link>
        </div>
      </form>
    </div>
  );
}
