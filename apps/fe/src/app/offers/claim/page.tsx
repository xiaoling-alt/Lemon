'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getToken } from '@/lib/auth-storage';

const RETURN_PATH = '/offers/claim';

const steps = [
  { icon: '🛒', title: '挑选商品', desc: '鲜果、饮品、零食等加入购物车' },
  { icon: '✓', title: '满 69 元', desc: '单笔订单商品金额合计达标' },
  { icon: '💰', title: '结算抵扣', desc: '收银台自动减 12 元，无需手动输入' },
];

export default function ClaimOfferPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace(`/login?returnUrl=${encodeURIComponent(RETURN_PATH)}`);
      return;
    }
    setAllowed(true);
  }, [router]);

  if (!allowed) {
    return (
      <main className="relative min-h-screen overflow-hidden bg-cream px-6 py-16 text-dark">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-lemon/25 blur-3xl" />
        <div className="relative mx-auto max-w-md">
          <div className="flex items-center gap-3 rounded-2xl border border-dark/10 bg-white px-4 py-4 shadow-sm">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-leaf border-t-transparent" aria-hidden />
            <p className="text-sm text-dark/65">正在校验登录状态…</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-cream text-dark">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-lemon/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-leaf/15 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-40 h-48 w-48 -translate-x-1/2 rounded-full bg-peach/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-full border-2 border-leaf bg-white px-6 py-3 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
          >
            <span aria-hidden>←</span>
            返回首页
          </Link>
          <p className="text-xs text-dark/45 sm:text-right">优惠已同步到当前登录账号</p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-lemon/35 bg-gradient-to-br from-white via-white to-lemon/15 shadow-xl shadow-dark/5 ring-1 ring-white/80">
          <div className="relative border-b border-lemon/25 bg-gradient-to-r from-leaf/10 via-white to-peach/15 px-6 py-8 sm:px-8 sm:py-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-[0.2em] text-leaf">LIMITED OFFER · 新客专享</p>
                <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
                  首单立减 <span className="text-leaf">12</span> 元
                </h1>
                <p className="mt-3 text-sm leading-7 text-dark/65 sm:text-base">
                  您已成功领取活动资格。订单满 <span className="font-semibold text-dark">69 元</span> 时，结算页将自动抵扣{' '}
                  <span className="font-semibold text-leaf">12 元</span>，可与部分活动叠加（以结算说明为准）。
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-leaf/40 bg-white/90 px-8 py-6 shadow-inner">
                <span className="text-4xl" aria-hidden>
                  🎫
                </span>
                <p className="mt-2 text-center text-xs font-medium text-dark/50">活动资格</p>
                <p className="mt-1 font-mono text-lg font-bold tracking-widest text-leaf">−¥12.00</p>
                <p className="mt-1 text-center text-[10px] text-dark/40">首单 · 满 69 可用</p>
              </div>
            </div>
          </div>

          <div className="px-6 py-8 sm:px-8">
            <p className="text-sm font-semibold text-dark/80">三步使用优惠</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {steps.map((s) => (
                <div
                  key={s.title}
                  className="rounded-2xl border border-dark/8 bg-cream/80 p-4 transition hover:border-leaf/25 hover:shadow-md"
                >
                  <span className="text-2xl" aria-hidden>
                    {s.icon}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-dark">{s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-dark/55">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 sm:px-5">
              <p className="flex flex-wrap items-start gap-2 text-sm leading-7 text-amber-950/90">
                <span className="shrink-0 rounded-md bg-amber-200/90 px-2 py-0.5 text-xs font-semibold text-amber-900">
                  温馨提示
                </span>
                <span>
                  每个账号参与规则以平台公示为准；若结算时未出现立减，请确认是否已达门槛或商品是否参与活动。需要换账号可{' '}
                  <Link href={`/login?returnUrl=${encodeURIComponent(RETURN_PATH)}`} className="font-semibold text-leaf underline-offset-2 hover:underline">
                    重新登录
                  </Link>
                  ，新用户可{' '}
                  <Link href={`/register?returnUrl=${encodeURIComponent(RETURN_PATH)}`} className="font-semibold text-leaf underline-offset-2 hover:underline">
                    注册
                  </Link>
                  后返回本页。
                </span>
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-full bg-leaf px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-leaf/25 transition hover:opacity-90"
              >
                去选购商品
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center justify-center rounded-full border-2 border-leaf bg-white px-8 py-3.5 text-sm font-semibold text-leaf shadow-sm transition hover:bg-leaf/5"
              >
                查看购物车
              </Link>
              <Link
                href="/products?category=鲜果"
                className="inline-flex items-center justify-center rounded-full border border-dark/15 bg-white px-8 py-3.5 text-sm font-medium text-dark/80 transition hover:border-leaf hover:text-leaf"
              >
                先看鲜果专区
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-dark/40">
          柠檬星球 · 阳光的味道，从枝头到你手中
        </p>
      </div>
    </main>
  );
}
