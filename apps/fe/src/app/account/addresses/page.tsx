'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AddressPayload,
  AddressWriteInput,
  createAddress,
  deleteAddress,
  fetchAddresses,
  updateAddress,
} from '@/lib/api';

const emptyForm: AddressWriteInput = {
  receiver: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  is_default: false,
};

export default function AccountAddressesPage() {
  const [list, setList] = useState<AddressPayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<AddressPayload | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<AddressWriteInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchAddresses();
      setList(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败，请先登录');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  function openCreate() {
    setEditing(null);
    setCreating(true);
    setForm({ ...emptyForm });
  }

  function openEdit(row: AddressPayload) {
    setCreating(false);
    setEditing(row);
    setForm({
      receiver: row.receiver,
      phone: row.phone,
      province: row.province,
      city: row.city,
      district: row.district,
      detail: row.detail,
      is_default: row.is_default,
    });
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
    setForm(emptyForm);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.receiver.trim() || !form.phone.trim()) {
      setError('请填写收货人与手机号');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await updateAddress(editing.id, form);
      } else {
        await createAddress(form);
      }
      closeForm();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id: number) {
    if (!window.confirm('确定删除该地址？')) return;
    setError('');
    try {
      await deleteAddress(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败');
    }
  }

  async function onSetDefault(id: number) {
    setError('');
    try {
      await updateAddress(id, { is_default: true });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '操作失败');
    }
  }

  return (
    <div>
      <Link href="/account" className="text-sm text-leaf hover:underline">
        ← 返回个人中心
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-display font-bold">收货地址</h2>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-full bg-leaf px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          新增地址
        </button>
      </div>

      {loading ? <p className="mt-4 text-sm text-dark/60">加载中...</p> : null}
      {error ? <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

      {(creating || editing) ? (
        <form
          onSubmit={onSave}
          className="mt-6 space-y-3 rounded-2xl border border-dark/10 bg-white p-6 shadow-sm"
        >
          <h3 className="font-semibold">{editing ? '编辑地址' : '新增地址'}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="text-dark/60">收货人</span>
              <input
                className="mt-1 w-full rounded-lg border border-dark/15 px-3 py-2 text-sm"
                value={form.receiver}
                onChange={(e) => setForm((f) => ({ ...f, receiver: e.target.value }))}
                required
              />
            </label>
            <label className="text-sm">
              <span className="text-dark/60">手机号</span>
              <input
                className="mt-1 w-full rounded-lg border border-dark/15 px-3 py-2 text-sm"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                required
              />
            </label>
            <label className="text-sm">
              <span className="text-dark/60">省</span>
              <input
                className="mt-1 w-full rounded-lg border border-dark/15 px-3 py-2 text-sm"
                value={form.province}
                onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))}
                required
              />
            </label>
            <label className="text-sm">
              <span className="text-dark/60">市</span>
              <input
                className="mt-1 w-full rounded-lg border border-dark/15 px-3 py-2 text-sm"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                required
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="text-dark/60">区/县</span>
              <input
                className="mt-1 w-full rounded-lg border border-dark/15 px-3 py-2 text-sm"
                value={form.district}
                onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                required
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="text-dark/60">详细地址</span>
              <input
                className="mt-1 w-full rounded-lg border border-dark/15 px-3 py-2 text-sm"
                value={form.detail}
                onChange={(e) => setForm((f) => ({ ...f, detail: e.target.value }))}
                required
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={!!form.is_default}
              onChange={(e) => setForm((f) => ({ ...f, is_default: e.target.checked }))}
            />
            设为默认地址
          </label>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-leaf px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? '保存中...' : '保存'}
            </button>
            <button type="button" onClick={closeForm} className="rounded-full border border-dark/20 px-5 py-2 text-sm">
              取消
            </button>
          </div>
        </form>
      ) : null}

      <ul className="mt-6 space-y-3">
        {list.map((addr) => (
          <li key={addr.id} className="rounded-2xl border border-dark/10 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">
                  {addr.receiver} {addr.phone}
                  {addr.is_default ? (
                    <span className="ml-2 rounded-full bg-leaf/15 px-2 py-0.5 text-xs text-leaf">默认</span>
                  ) : null}
                </p>
                <p className="mt-1 text-sm text-dark/70">
                  {addr.province}
                  {addr.city}
                  {addr.district}
                  {addr.detail}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                {!addr.is_default ? (
                  <button type="button" onClick={() => onSetDefault(addr.id)} className="text-leaf hover:underline">
                    设为默认
                  </button>
                ) : null}
                <button type="button" onClick={() => openEdit(addr)} className="text-dark/70 hover:underline">
                  编辑
                </button>
                <button type="button" onClick={() => onDelete(addr.id)} className="text-red-600 hover:underline">
                  删除
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {!loading && !list.length && !creating ? (
        <p className="mt-6 text-sm text-dark/55">暂无地址，请点击「新增地址」添加。</p>
      ) : null}
    </div>
  );
}
