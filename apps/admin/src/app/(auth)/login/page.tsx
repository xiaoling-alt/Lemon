'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { loginByPhone } from '@/lib/api/auth';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || '/';

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function normalizeAdminRole(role?: string | null) {
    const v = (role || '').toLowerCase();
    if (v === 'admin' || v === 'operator') return v;
    return 'operator';
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await loginByPhone(phone.trim(), password);
      localStorage.setItem('lp_admin_token', res.token);
      localStorage.setItem('lp_admin_role', normalizeAdminRole(res.user.role));
      document.cookie = `lp_admin_token=${res.token}; Path=/; Max-Age=86400; SameSite=Lax`;
      router.replace(returnUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-100 p-4 md:p-8">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-leaf/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 -top-8 h-72 w-72 rounded-full bg-lime-200/40 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100vh-2rem)] w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden rounded-3xl border border-white/50 bg-gradient-to-br from-leaf to-emerald-600 p-8 text-white shadow-xl lg:block">
          <p className="inline-flex items-center rounded-full border border-white/30 px-3 py-1 text-xs">
            Lemon Planet Admin
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-tight">
            柠檬星球
            <br />
            运营管理中心
          </h1>
          <p className="mt-4 max-w-md text-sm text-white/85">
            登录后可统一管理商品、订单、内容与会员数据，支持你快速完成上新、活动和履约操作。
          </p>

          <div className="mt-8 grid gap-3">
            <article className="rounded-xl border border-white/20 bg-white/10 p-4">
              <p className="text-sm font-semibold">商品运营</p>
              <p className="mt-1 text-xs text-white/80">商品上下架、SKU 与库存维护、封面图管理</p>
            </article>
            <article className="rounded-xl border border-white/20 bg-white/10 p-4">
              <p className="text-sm font-semibold">订单处理</p>
              <p className="mt-1 text-xs text-white/80">订单状态查看、支付演示、后续发货流程扩展</p>
            </article>
            <article className="rounded-xl border border-white/20 bg-white/10 p-4">
              <p className="text-sm font-semibold">内容与会员</p>
              <p className="mt-1 text-xs text-white/80">文章、Banner、会员档案与地址信息集中管理</p>
            </article>
          </div>
        </section>

        <section className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-lg md:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-leaf">Admin Login</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">登录后台</h2>
            <p className="mt-2 text-sm text-slate-500">
              使用后端真实账号登录，登录态将用于调用受保护运营 API。
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">手机号</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入手机号"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-leaf"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">密码</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none transition focus:border-leaf"
              />
            </label>

            {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-leaf px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? '登录中...' : '进入后台'}
            </button>

            <div className="rounded-xl border border-leaf/25 bg-leaf/5 px-3 py-2 text-xs text-slate-700">
              <p>测试手机号：13800138000</p>
              <p className="mt-1">测试密码：123456</p>
            </div>
          </form>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <p>请使用数据库中已存在的账号。</p>
            <p className="mt-1">若未注册，可先在前台完成注册，再登录后台。</p>
            <p className="mt-2 text-slate-500">安全提示：请勿在公用设备勾选浏览器保存密码。</p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-100" />}>
      <LoginPageContent />
    </Suspense>
  );
}
