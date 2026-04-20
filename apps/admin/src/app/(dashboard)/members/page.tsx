'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { fetchMembers, type MemberListItem } from '@/lib/api/members';

export default function MembersPage() {
  const [rows, setRows] = useState<MemberListItem[]>([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMembers()
      .then((res) => setRows(res))
      .catch((e) => setError(e instanceof Error ? e.message : '会员加载失败'))
      .finally(() => setLoading(false));
  }, []);

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        const q = keyword.trim().toLowerCase();
        if (!q) return true;
        return row.nickname.toLowerCase().includes(q) || row.phone.includes(q);
      }),
    [keyword, rows],
  );

  const totalOrders = useMemo(
    () => rows.reduce((sum, row) => sum + Number(row.orders || 0), 0),
    [rows],
  );

  return (
    <div>
      <PageTitle title="会员管理" description="查看用户列表与收货地址信息（真实 API）。" />
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="text-slate-500">会员总数</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{rows.length}</p>
        </article>
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="text-slate-500">累计订单数</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{totalOrders}</p>
        </article>
        <article className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="text-slate-500">活跃会员（有订单）</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {rows.filter((x) => Number(x.orders) > 0).length}
          </p>
        </article>
      </div>
      <div className="mb-4">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="按昵称或手机号搜索"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">昵称</th>
              <th className="px-4 py-3">手机号</th>
              <th className="px-4 py-3">等级</th>
              <th className="px-4 py-3">订单数</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">加载中...</td>
              </tr>
            ) : null}
            {filteredRows.map((row) => (
              <tr key={row.id} className="border-t border-slate-200">
                <td className="px-4 py-3">{row.nickname}</td>
                <td className="px-4 py-3">{row.phone}</td>
                <td className="px-4 py-3">Lv.{row.member_level}</td>
                <td className="px-4 py-3">{row.orders}</td>
                <td className="px-4 py-3">
                  <Link href={`/members/${row.id}`} className="text-leaf hover:underline">
                    查看详情
                  </Link>
                </td>
              </tr>
            ))}
            {!loading && filteredRows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">暂无会员</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
