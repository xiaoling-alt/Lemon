'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useMemo, useState } from 'react';
import { loginByPhone } from '@/lib/api';
import { saveAuth } from '@/lib/auth-storage';
import { useCartStore } from '@/stores/cart';

const PHONE_RE = /^1[3-9]\d{9}$/;

function safeReturnUrl(raw: string | null): string {
  if (!raw || !raw.startsWith('/')) return '/';
  if (raw.startsWith('//')) return '/';
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = safeReturnUrl(searchParams.get('returnUrl'));

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const phoneValid = useMemo(() => PHONE_RE.test(phone), [phone]);

  const registerHref = useMemo(() => {
    const raw = searchParams.get('returnUrl');
    if (!raw) return '/register';
    return `/register?returnUrl=${encodeURIComponent(raw)}`;
  }, [searchParams]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!phoneValid) {
      setError('手机号格式不正确，请输入 11 位大陆手机号');
      return;
    }
    if (password.length < 6) {
      setError('密码至少 6 位');
      return;
    }

    try {
      setLoading(true);
      const result = await loginByPhone(phone, password);
      saveAuth(result.token, result.user);
      await useCartStore.getState().loadCart();
      router.replace(returnUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : '登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream px-6 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-lemon/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-leaf/15 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-24 h-56 w-56 -translate-x-1/2 rounded-full bg-white/50 blur-3xl" />
      <Link
        href="/"
        className="absolute left-6 top-6 z-10 inline-flex items-center gap-1 rounded-full border border-leaf/30 bg-leaf px-4 py-2 text-sm font-medium text-white shadow-md shadow-leaf/20 transition hover:-translate-y-0.5 hover:bg-leaf/90"
      >
        <span>←</span>
        <span>返回首页</span>
      </Link>

      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-lemon/20 bg-white/95 shadow-2xl shadow-black/10 ring-1 ring-white/60 md:grid-cols-2">
        <section className="hidden bg-gradient-to-br from-leaf via-leaf to-dark p-10 text-white md:block">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-sm">
            <span>🍋</span>
            <span>欢迎回来</span>
          </div>
          <h2 className="text-4xl font-display font-bold leading-tight">每一次登录，离新鲜更近一步</h2>
          <p className="mt-5 text-sm leading-7 text-white/85">
            登录后可以同步购物车、查看订单状态，并收藏你最喜欢的柠檬产品与科普内容。
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/90">
            <li>✓ 浏览和下单全流程无缝同步</li>
            <li>✓ 订单动态及时可查</li>
            <li>✓ 专属活动和优惠提醒</li>
          </ul>
          <div className="mt-8 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">Today&apos;s freshness</p>
            <p className="mt-2 text-sm text-white/90">安岳鲜果已上新，今天下单预计 48h 内送达。</p>
          </div>
        </section>

        <section className="p-7 sm:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lemon/40 bg-lemon/15 px-3 py-1 text-xs font-semibold text-dark">
            <span>Secure Login</span>
            <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
            <span>账户安全保护中</span>
          </div>
          <h1 className="mb-2 text-3xl font-bold text-dark">手机号登录</h1>
          <p className="mb-6 text-sm text-dark/60">输入手机号和密码，继续你的柠檬旅程。</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm text-dark/80">手机号</span>
              <input
                className="w-full rounded-xl border border-dark/15 bg-white px-3 py-2.5 outline-none transition focus:border-lemon focus:shadow-[0_0_0_4px_rgba(247,201,72,0.2)]"
                placeholder="请输入 11 位手机号"
                value={phone}
                onChange={(e) => setPhone(e.target.value.trim())}
                maxLength={11}
                inputMode="numeric"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm text-dark/80">密码</span>
              <input
                type="password"
                className="w-full rounded-xl border border-dark/15 bg-white px-3 py-2.5 outline-none transition focus:border-lemon focus:shadow-[0_0_0_4px_rgba(247,201,72,0.2)]"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-lemon to-peach px-4 py-2.5 font-semibold text-white shadow-lg shadow-lemon/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-dark/10 bg-cream/70 px-4 py-3 text-xs leading-6 text-dark/70">
            温馨提示：演示账号可使用 <span className="font-semibold">13800138000 / 123456</span>，登录后将自动同步购物车与订单。
          </div>

          <div className="mt-5 flex items-center justify-between text-sm text-dark/60">
            <p>
              还没有账号？{' '}
              <Link href={registerHref} className="font-medium text-leaf hover:underline">
                去注册
              </Link>
            </p>
            <span className="text-xs text-dark/40">支持手机号快捷登录升级</span>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream px-6 py-10 text-dark">加载中...</main>}>
      <LoginForm />
    </Suspense>
  );
}
