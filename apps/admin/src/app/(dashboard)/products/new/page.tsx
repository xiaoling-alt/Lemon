'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { createProduct } from '@/lib/api/products';

type EditableSku = {
  localId: string;
  name: string;
  price: string;
  sale_price: string;
  stock: string;
  is_active: boolean;
};

function newSku(seed = Date.now()): EditableSku {
  return {
    localId: `sku-${seed}-${Math.random().toString(36).slice(2, 8)}`,
    name: '默认规格',
    price: '39.9',
    sale_price: '29.9',
    stock: '100',
    is_active: true,
  };
}

export default function NewProductPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('鲜果');
  const [coverImage, setCoverImage] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [skus, setSkus] = useState<EditableSku[]>([newSku()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');

  const canWrite = role === 'admin';

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
  }, []);

  function addImage() {
    const url = newImageUrl.trim();
    if (!url) return;
    setImages((prev) => [...prev, url]);
    setNewImageUrl('');
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function updateSku(localId: string, patch: Partial<EditableSku>) {
    setSkus((prev) => prev.map((sku) => (sku.localId === localId ? { ...sku, ...patch } : sku)));
  }

  function addSku() {
    setSkus((prev) => [...prev, newSku()]);
  }

  function removeSku(localId: string) {
    setSkus((prev) => prev.filter((sku) => sku.localId !== localId));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canWrite) {
      setError('当前角色无权限新建商品');
      return;
    }
    if (skus.length === 0) {
      setError('至少需要 1 条 SKU');
      return;
    }
    if (skus.some((sku) => !sku.name.trim())) {
      setError('SKU 名称不能为空');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const created = await createProduct({
        name: name.trim(),
        category: category.trim(),
        cover_image: coverImage.trim(),
        images,
        description: description.trim(),
        detail: description.trim(),
        is_active: true,
        skus: skus.map((sku) => ({
          name: sku.name.trim(),
          price: Number(sku.price || 0),
          sale_price: Number(sku.sale_price || 0),
          stock: Number(sku.stock || 0),
          is_active: sku.is_active,
        })),
      });
      router.replace(`/products/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageTitle title="新建商品" description="已接入真实 API，保存后将跳转商品编辑页。" />
      {!canWrite ? (
        <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          当前角色为只读（operator），无权限新建商品。
        </p>
      ) : null}
      <form className="space-y-4 rounded-lg border border-slate-200 p-4" onSubmit={handleSubmit}>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">商品名称</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="例如：安岳黄柠檬 5kg"
            required
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">分类</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            placeholder="例如：鲜果"
            required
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
        {coverImage.trim() ? (
          <div className="rounded-md border border-slate-200 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverImage} alt="封面预览" className="h-36 w-full rounded object-cover" />
          </div>
        ) : null}
        <div className="rounded-md border border-slate-200 p-3">
          <p className="mb-2 text-sm font-medium text-slate-700">商品组图（多图）</p>
          <div className="flex gap-2">
            <input
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              placeholder="输入图片 URL 后点击添加"
            />
            <button type="button" onClick={addImage} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              添加
            </button>
          </div>
          <ul className="mt-3 space-y-2">
            {images.map((url, index) => (
              <li key={`${url}-${index}`} className="rounded-md border border-slate-200 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`组图-${index + 1}`} className="h-28 w-full rounded object-cover" />
                <p className="mt-1 truncate text-xs text-slate-500">{url}</p>
                <div className="mt-2 flex gap-2 text-xs">
                  <button type="button" onClick={() => moveImage(index, -1)} className="rounded border border-slate-300 px-2 py-1">上移</button>
                  <button type="button" onClick={() => moveImage(index, 1)} className="rounded border border-slate-300 px-2 py-1">下移</button>
                  <button type="button" onClick={() => removeImage(index)} className="rounded border border-red-300 px-2 py-1 text-red-700">删除</button>
                </div>
              </li>
            ))}
            {images.length === 0 ? <li className="text-xs text-slate-500">暂无组图</li> : null}
          </ul>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">商品简介</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            rows={4}
            placeholder="输入简介..."
          />
        </label>
        <div className="rounded-md border border-slate-200 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-slate-700">SKU 管理（多规格）</p>
            <button type="button" onClick={addSku} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs">新增 SKU</button>
          </div>
          <div className="space-y-3">
            {skus.map((sku) => (
              <div key={sku.localId} className="rounded-md border border-slate-200 p-2">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                  <input
                    value={sku.name}
                    onChange={(e) => updateSku(sku.localId, { name: e.target.value })}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                    placeholder="规格名，如 3斤装"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={sku.price}
                    onChange={(e) => updateSku(sku.localId, { price: e.target.value })}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                    placeholder="原价"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={sku.sale_price}
                    onChange={(e) => updateSku(sku.localId, { sale_price: e.target.value })}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                    placeholder="活动价"
                  />
                  <input
                    type="number"
                    value={sku.stock}
                    onChange={(e) => updateSku(sku.localId, { stock: e.target.value })}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                    placeholder="库存"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={sku.is_active}
                      onChange={(e) => updateSku(sku.localId, { is_active: e.target.checked })}
                    />
                    启用
                  </label>
                  <button type="button" onClick={() => removeSku(sku.localId)} className="rounded border border-red-300 px-2 py-1 text-xs text-red-700">删除</button>
                </div>
              </div>
            ))}
            {skus.length === 0 ? <p className="text-xs text-slate-500">暂无 SKU，请先新增。</p> : null}
          </div>
        </div>
        {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? '保存中...' : '保存'}
          </button>
          <Link href="/products" className="rounded-md border border-slate-300 px-4 py-2 text-sm">返回列表</Link>
        </div>
      </form>
    </div>
  );
}
