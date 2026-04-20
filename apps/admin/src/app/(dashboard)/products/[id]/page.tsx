'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { fetchProductDetail, removeProduct, updateProduct } from '@/lib/api/products';

type EditableSku = {
  localId: string;
  id?: number;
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
    price: '0',
    sale_price: '0',
    stock: '0',
    is_active: true,
  };
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [skus, setSkus] = useState<EditableSku[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState<'admin' | 'operator'>('operator');
  const canWrite = role === 'admin';

  async function loadDetail() {
    setLoading(true);
    setError('');
    try {
      const detail = await fetchProductDetail(id);
      setName(detail.name || '');
      setCategory(detail.category || '');
      setCoverImage(detail.cover_image || '');
      setImages(Array.isArray(detail.images) ? detail.images : []);
      setDescription(detail.description || '');
      setActive(!!detail.is_active);
      const mappedSkus = (detail.skus || []).map((sku) => ({
        localId: `sku-${sku.id}`,
        id: sku.id,
        name: sku.name || '',
        price: String(Number(sku.price ?? 0)),
        sale_price: String(Number(sku.sale_price ?? 0)),
        stock: String(Number(sku.stock ?? 0)),
        is_active: !!sku.is_active,
      }));
      setSkus(mappedSkus.length ? mappedSkus : [newSku()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : '商品详情加载失败');
    } finally {
      setLoading(false);
    }
  }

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

  useEffect(() => {
    setRole(((localStorage.getItem('lp_admin_role') || 'operator') as 'admin' | 'operator'));
    if (!Number.isNaN(id)) {
      loadDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canWrite) {
      setError('当前角色无权限保存');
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
    setSaving(true);
    setError('');
    try {
      await updateProduct(id, {
        name: name.trim(),
        category: category.trim(),
        cover_image: coverImage.trim(),
        images,
        description: description.trim(),
        detail: description.trim(),
        is_active: active,
        skus: skus.map((sku) => ({
          ...(sku.id ? { id: sku.id } : {}),
          name: sku.name.trim(),
          price: Number(sku.price || 0),
          sale_price: Number(sku.sale_price || 0),
          stock: Number(sku.stock || 0),
          is_active: sku.is_active,
        })),
      });
      await loadDetail();
    } catch (e) {
      setError(e instanceof Error ? e.message : '保存失败');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    if (!canWrite) {
      setError('当前角色无权限下架');
      return;
    }
    if (!window.confirm('确定要下架该商品吗？')) return;
    setSaving(true);
    setError('');
    try {
      await removeProduct(id);
      router.replace('/products');
    } catch (e) {
      setError(e instanceof Error ? e.message : '下架失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageTitle title={`${canWrite ? '编辑' : '查看'}商品 #${params.id}`} description="已接入真实 API：读取可用；写操作仅 admin。" />
      {loading ? <p className="mb-4 text-sm text-slate-500">加载中...</p> : null}
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <form className="space-y-4 rounded-lg border border-slate-200 p-4" onSubmit={handleSave}>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">商品名称</span>
          <input value={name} onChange={(e) => setName(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">分类</span>
          <input value={category} onChange={(e) => setCategory(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">封面图 URL</span>
          <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} disabled={!canWrite} className="w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-50" />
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
              disabled={!canWrite}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
              placeholder="输入图片 URL 后点击添加"
            />
            <button type="button" onClick={addImage} disabled={!canWrite} className="rounded-md border border-slate-300 px-3 py-2 text-sm disabled:opacity-60">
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
                  <button type="button" onClick={() => moveImage(index, -1)} disabled={!canWrite} className="rounded border border-slate-300 px-2 py-1 disabled:opacity-60">上移</button>
                  <button type="button" onClick={() => moveImage(index, 1)} disabled={!canWrite} className="rounded border border-slate-300 px-2 py-1 disabled:opacity-60">下移</button>
                  <button type="button" onClick={() => removeImage(index)} disabled={!canWrite} className="rounded border border-red-300 px-2 py-1 text-red-700 disabled:opacity-60">删除</button>
                </div>
              </li>
            ))}
            {images.length === 0 ? <li className="text-xs text-slate-500">暂无组图</li> : null}
          </ul>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">简介</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={!canWrite}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            rows={4}
          />
        </label>
        <div className="rounded-md border border-slate-200 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-slate-700">SKU 管理（多规格）</p>
            <button type="button" onClick={addSku} disabled={!canWrite} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs disabled:opacity-60">新增 SKU</button>
          </div>
          <div className="space-y-3">
            {skus.map((sku) => (
              <div key={sku.localId} className="rounded-md border border-slate-200 p-2">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                  <input
                    value={sku.name}
                    onChange={(e) => updateSku(sku.localId, { name: e.target.value })}
                    disabled={!canWrite}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50"
                    placeholder="规格名，如 3斤装"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={sku.price}
                    onChange={(e) => updateSku(sku.localId, { price: e.target.value })}
                    disabled={!canWrite}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50"
                    placeholder="原价"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={sku.sale_price}
                    onChange={(e) => updateSku(sku.localId, { sale_price: e.target.value })}
                    disabled={!canWrite}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50"
                    placeholder="活动价"
                  />
                  <input
                    type="number"
                    value={sku.stock}
                    onChange={(e) => updateSku(sku.localId, { stock: e.target.value })}
                    disabled={!canWrite}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50"
                    placeholder="库存"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={sku.is_active}
                      onChange={(e) => updateSku(sku.localId, { is_active: e.target.checked })}
                      disabled={!canWrite}
                    />
                    启用
                  </label>
                  <button type="button" onClick={() => removeSku(sku.localId)} disabled={!canWrite} className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 disabled:opacity-60">删除</button>
                </div>
              </div>
            ))}
            {skus.length === 0 ? <p className="text-xs text-slate-500">暂无 SKU，请先新增。</p> : null}
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} disabled={!canWrite} />
          是否上架
        </label>
        <div className="flex flex-wrap gap-2">
          {canWrite ? (
            <>
              <button type="submit" disabled={saving} className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? '保存中...' : '保存'}
              </button>
              <button type="button" onClick={handleRemove} disabled={saving} className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700 disabled:opacity-60">
                下架（软删除）
              </button>
            </>
          ) : (
            <span className="rounded-md border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-500">
              只读角色不可编辑
            </span>
          )}
          <Link href="/products" className="rounded-md border border-slate-300 px-4 py-2 text-sm">
            返回商品列表
          </Link>
        </div>
      </form>
    </div>
  );
}
