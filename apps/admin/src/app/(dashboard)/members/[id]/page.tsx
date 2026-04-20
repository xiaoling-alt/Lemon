'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import PageTitle from '@/components/common/page-title';
import { fetchMemberDetail, type MemberDetailPayload } from '@/lib/api/members';

export default function MemberDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [data, setData] = useState<MemberDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (Number.isNaN(id)) return;
    fetchMemberDetail(id)
      .then((res) => setData(res))
      .catch((e) => setError(e instanceof Error ? e.message : '详情加载失败'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <PageTitle title={`会员详情 #${params.id}`} description="查看用户基础资料、订单概况与收货地址。" />
      {loading ? <p className="mb-4 text-sm text-slate-500">加载中...</p> : null}
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      {data ? (
        <section className="rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
          <p>昵称：{data.user.nickname}</p>
          <p className="mt-2">手机号：{data.user.phone}</p>
          <p className="mt-2">会员等级：Lv.{data.user.member_level}</p>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <h2 className="font-semibold">收货地址</h2>
            <ul className="mt-2 space-y-2">
              {data.addresses.map((addr) => (
                <li key={addr.id} className="rounded-md border border-slate-200 px-3 py-2">
                  <p>{addr.receiver} {addr.phone} {addr.is_default ? '(默认)' : ''}</p>
                  <p className="text-slate-600">{addr.province} {addr.city} {addr.district} {addr.detail}</p>
                </li>
              ))}
              {data.addresses.length === 0 ? <li className="text-slate-500">暂无地址</li> : null}
            </ul>
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4">
            <h2 className="font-semibold">最近订单</h2>
            <ul className="mt-2 space-y-2">
              {data.orders.map((order) => (
                <li key={order.id} className="rounded-md border border-slate-200 px-3 py-2">
                  <p>#{order.order_no}（状态 {order.status}）</p>
                  <p className="text-slate-600">金额：¥{Number(order.pay_amount).toFixed(2)}</p>
                </li>
              ))}
              {data.orders.length === 0 ? <li className="text-slate-500">暂无订单</li> : null}
            </ul>
          </div>
          <div className="mt-4">
            <Link href="/members" className="text-leaf hover:underline">
              返回会员列表
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
