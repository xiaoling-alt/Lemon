'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import PageTitle from '@/components/common/page-title';
import { fetchDashboardStats, fetchOrders } from '@/lib/api/orders';

export default function DashboardPage() {
  const [stats, setStats] = useState({ todayOrders: 0, todaySales: 0, todayVisitors: 0 });
  const [pendingOrders, setPendingOrders] = useState(0);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');

  async function loadDashboard() {
    setError('');
    try {
      const [statsRes, pendingRes] = await Promise.all([
        fetchDashboardStats(),
        fetchOrders({ page: 1, pageSize: 1, status: 1 }),
      ]);
      setStats(statsRes);
      setPendingOrders(pendingRes.total || 0);
      setUpdatedAt(new Date().toLocaleString());
    } catch (e) {
      setError(e instanceof Error ? e.message : '仪表盘加载失败');
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const kpis = [
    { label: '今日订单', value: String(stats.todayOrders) },
    { label: '今日销售额', value: `¥${Number(stats.todaySales).toFixed(2)}` },
    { label: '今日访客', value: String(stats.todayVisitors) },
    { label: '待支付订单', value: String(pendingOrders) },
  ];

  const estimatedPaidOrders = Math.max(0, stats.todayOrders - Math.min(pendingOrders, stats.todayOrders));
  const paidRate = stats.todayOrders > 0 ? `${Math.round((estimatedPaidOrders / stats.todayOrders) * 100)}%` : '0%';

  return (
    <div>
      <PageTitle title="运营仪表盘" description="查看今日订单、销售额与访客趋势（真实统计）。" />
      {error ? <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
      <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <p className="text-slate-600">最后更新时间：{updatedAt || '加载中...'}</p>
        <button type="button" onClick={loadDashboard} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs hover:bg-white">
          刷新数据
        </button>
      </div>
      <section className="grid grid-cols-1 gap-3 md:grid-cols-4">
        {kpis.map((item) => (
          <article key={item.label} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{item.value}</p>
          </article>
        ))}
      </section>
      <section className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <article className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-800">今日运营洞察</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>支付转化参考：{paidRate}</li>
            <li>待支付订单：{pendingOrders} 单，可在订单页重点跟进。</li>
            <li>访客增长策略：建议新增 Banner 活动位提升转化。</li>
          </ul>
        </article>
        <article className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-800">快捷入口</h3>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link href="/orders" className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-50">处理订单</Link>
            <Link href="/products/new" className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-50">发布新品</Link>
            <Link href="/articles/new" className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-50">发布文章</Link>
            <Link href="/banners" className="rounded-md border border-slate-300 px-3 py-2 hover:bg-slate-50">调整 Banner</Link>
          </div>
        </article>
      </section>
    </div>
  );
}
