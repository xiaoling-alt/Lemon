'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getUser, setUser } from '@/lib/auth-storage';
import { updateProfile } from '@/lib/api';
import { loadMemberMeta, performCheckIn, type MemberMeta } from '@/lib/member-storage';
import { MEMBER_TIERS, nextTierProgress, tierFromGrowth } from '@/lib/member-tiers';
import ProfileAvatarSection from '@/components/profile-avatar-section';

export default function AccountOverviewClient() {
  const [userLabel, setUserLabel] = useState('访客');
  const [meta, setMeta] = useState<MemberMeta | null>(null);
  const [mounted, setMounted] = useState(false);
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
  const [nicknameInput, setNicknameInput] = useState('');
  const [initialNickname, setInitialNickname] = useState('');
  const [savingNickname, setSavingNickname] = useState(false);
  const [nicknameMsg, setNicknameMsg] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setMeta(loadMemberMeta());
  }, []);

  useEffect(() => {
    setMounted(true);
    const u = getUser();
    if (u) {
      const nick = typeof u.nickname === 'string' ? u.nickname.trim() : '';
      const phone = typeof u.phone === 'string' ? u.phone : '';
      if (nick) setUserLabel(nick);
      else if (phone.length >= 4) setUserLabel(`用户 ${phone.slice(-4)}`);
      else setUserLabel('会员');
      setNicknameInput(nick || '');
      setInitialNickname(nick || '');
    } else {
      setUserLabel('未登录');
    }
    refresh();
  }, [refresh]);

  const tier = useMemo(() => (meta ? tierFromGrowth(meta.growth) : MEMBER_TIERS[0]), [meta]);
  const progress = useMemo(() => (meta ? nextTierProgress(meta.growth) : nextTierProgress(0)), [meta]);

  function handleCheckIn() {
    const r = performCheckIn();
    setCheckInMsg(r.message);
    setMeta(r.meta);
    if (r.success) {
      window.setTimeout(() => setCheckInMsg(null), 4500);
    }
  }

  async function handleUpdateNickname() {
    const nickname = nicknameInput.trim();
    setNicknameMsg(null);
    if (!nickname) {
      setNicknameMsg('昵称不能为空');
      return;
    }
    if (nickname.length > 50) {
      setNicknameMsg('昵称最多 50 个字符');
      return;
    }

    try {
      setSavingNickname(true);
      const updatedUser = await updateProfile(nickname);
      setUser(updatedUser);
      setUserLabel(nickname);
      setInitialNickname(nickname);
      setNicknameMsg('昵称更新成功');
      window.dispatchEvent(new Event('lemon-user-updated'));
    } catch (e) {
      setNicknameMsg(e instanceof Error ? e.message : '昵称更新失败');
    } finally {
      setSavingNickname(false);
    }
  }

  useEffect(() => {
    if (!nicknameMsg || !nicknameMsg.includes('成功')) return;
    const timer = window.setTimeout(() => setNicknameMsg(null), 2000);
    return () => window.clearTimeout(timer);
  }, [nicknameMsg]);

  const today = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const alreadyChecked = meta?.lastCheckInDate === today;
  const nicknameTrimmed = nicknameInput.trim();
  const nicknameChanged = nicknameTrimmed !== initialNickname;
  const nicknameTooLong = nicknameTrimmed.length > 50;
  const nicknameEmpty = nicknameTrimmed.length === 0;
  const disableSaveNickname = savingNickname || nicknameTooLong || nicknameEmpty || !nicknameChanged;
  const nicknameSuggestions = ['柠檬达人', '鲜果控', '柠香生活家'];

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-dark/10 bg-gradient-to-br from-leaf/15 via-white to-peach/20 shadow-lg shadow-leaf/10">
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-stretch md:justify-between md:p-8">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
            <ProfileAvatarSection userLabel={userLabel} />
            <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.2em] text-leaf/90">LEMON CLUB</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-dark md:text-3xl">会员中心</h2>
            <p className="mt-1 text-sm text-dark/60">
              欢迎，<span className="font-semibold text-dark">{userLabel}</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${tier.badgeClass}`}
              >
                {tier.name}
              </span>
              {mounted && meta ? (
                <span className="text-xs text-dark/50">成长值 {meta.growth} · 连续签到 {meta.checkInStreak} 天</span>
              ) : null}
            </div>
            {mounted && meta ? (
              <div className="mt-4 max-w-md">
                {progress.next ? (
                  <>
                    <div className="mb-1 flex justify-between text-xs text-dark/55">
                      <span>距 {progress.next.name}</span>
                      <span>还需 {progress.pointsToNext} 成长值</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-white/80 ring-1 ring-dark/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-leaf to-lemon transition-all duration-500"
                        style={{ width: `${progress.progress}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="text-xs font-medium text-leaf">已达最高等级，继续赚积分兑好礼吧</p>
                )}
              </div>
            ) : null}
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col justify-between gap-3 sm:w-auto sm:min-w-[200px]">
            <div className="rounded-2xl border border-white/60 bg-white/90 px-4 py-3 text-center shadow-sm">
              <p className="text-xs text-dark/50">当前积分</p>
              <p className="mt-1 font-display text-3xl font-bold text-leaf">{mounted && meta ? meta.points : '—'}</p>
              <p className="mt-0.5 text-[10px] text-dark/40">下单、签到、任务可继续累计</p>
            </div>
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={!mounted || alreadyChecked}
              className="rounded-2xl bg-leaf px-4 py-3 text-sm font-bold text-white shadow-md shadow-leaf/25 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {alreadyChecked ? '今日已签到' : '每日签到领成长值'}
            </button>
          </div>
        </div>
        {checkInMsg ? (
          <p
            className={`border-t border-white/50 px-6 py-2 text-sm ${
              checkInMsg.includes('已签到') ? 'text-amber-800 bg-amber-50/90' : 'text-emerald-800 bg-emerald-50/90'
            } md:px-8`}
          >
            {checkInMsg}
          </p>
        ) : null}
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/account/addresses"
          className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf/30 hover:shadow-md"
        >
          <p className="text-2xl" aria-hidden>
            📍
          </p>
          <h3 className="mt-2 font-semibold group-hover:text-leaf">收货地址</h3>
          <p className="mt-1 text-sm text-dark/55">新增、默认地址，结算自动带出</p>
        </Link>
        <Link
          href="/account/password"
          className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf/30 hover:shadow-md"
        >
          <p className="text-2xl" aria-hidden>
            🔐
          </p>
          <h3 className="mt-2 font-semibold group-hover:text-leaf">修改密码</h3>
          <p className="mt-1 text-sm text-dark/55">验证原密码后设置新密码</p>
        </Link>
        <Link
          href="/orders"
          className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf/30 hover:shadow-md"
        >
          <p className="text-2xl" aria-hidden>
            📦
          </p>
          <h3 className="mt-2 font-semibold group-hover:text-leaf">我的订单</h3>
          <p className="mt-1 text-sm text-dark/55">物流、售后与评价</p>
        </Link>
        <Link
          href="/cart"
          className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf/30 hover:shadow-md"
        >
          <p className="text-2xl" aria-hidden>
            🛒
          </p>
          <h3 className="mt-2 font-semibold group-hover:text-leaf">购物车</h3>
          <p className="mt-1 text-sm text-dark/55">去结算、用券与满减</p>
        </Link>
        <Link
          href="/service/points"
          className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md"
        >
          <p className="text-2xl" aria-hidden>
            🎁
          </p>
          <h3 className="mt-2 font-semibold group-hover:text-amber-800">积分与会员说明</h3>
          <p className="mt-1 text-sm text-dark/55">规则、兑换与等级权益（说明页）</p>
        </Link>
        <Link
          href="/reviews"
          className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-leaf/30 hover:shadow-md"
        >
          <p className="text-2xl" aria-hidden>
            💬
          </p>
          <h3 className="mt-2 font-semibold group-hover:text-leaf">用户口碑</h3>
          <p className="mt-1 text-sm text-dark/55">看看大家怎么说</p>
        </Link>
      </div>

      <section className="rounded-2xl border border-dark/10 bg-white p-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-dark">个人资料</h3>
        <p className="mt-1 text-sm text-dark/50">可在此修改个人昵称，保存后前台展示会同步更新。</p>
        <div className="mt-4 rounded-2xl border border-dark/10 bg-cream/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-dark/55">
              当前昵称：<span className="font-semibold text-dark">{initialNickname || '未设置'}</span>
            </p>
            <p className={`${nicknameTooLong ? 'text-red-600' : 'text-dark/45'}`}>
              {nicknameTrimmed.length}/50
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              value={nicknameInput}
              onChange={(e) => setNicknameInput(e.target.value)}
              placeholder="请输入昵称"
              className={`w-full max-w-sm rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-lemon ${
                nicknameTooLong ? 'border-red-300' : 'border-dark/15'
              }`}
            />
            <button
              type="button"
              onClick={handleUpdateNickname}
              disabled={disableSaveNickname}
              className="rounded-xl bg-leaf px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingNickname ? '保存中...' : '保存昵称'}
            </button>
            <button
              type="button"
              onClick={() => {
                setNicknameInput(initialNickname);
                setNicknameMsg(null);
              }}
              disabled={savingNickname || !nicknameChanged}
              className="rounded-xl border border-dark/15 px-4 py-2 text-sm text-dark/70 transition hover:border-dark/30 hover:text-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              重置
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-dark/45">昵称建议：</span>
            {nicknameSuggestions.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setNicknameInput(name);
                  setNicknameMsg(null);
                }}
                className="rounded-full border border-dark/15 bg-white px-3 py-1 text-dark/70 transition hover:border-leaf/30 hover:text-leaf"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        {nicknameTooLong ? <p className="mt-2 text-sm text-red-600">昵称不能超过 50 个字符</p> : null}
        {nicknameMsg ? (
          <p className={`mt-2 text-sm ${nicknameMsg.includes('成功') ? 'text-emerald-700' : 'text-red-600'}`}>
            {nicknameMsg}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-dark/10 bg-white p-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-dark">当前等级权益</h3>
        <p className="mt-1 text-sm text-dark/50">以下为柠檬星球会员体系演示说明，实际以活动与公告为准。</p>
        <ul className="mt-4 space-y-2 text-sm text-dark/80">
          {tier.benefits.map((b) => (
            <li key={b} className="flex gap-2">
              <span className="text-leaf">✓</span>
              {b}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-dark/10 bg-white p-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-dark">等级一览</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-dark/10 text-xs font-semibold text-dark/45">
                <th className="pb-3 pr-4">等级</th>
                <th className="pb-3 pr-4">所需成长值</th>
                <th className="pb-3">示例权益</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark/8">
              {MEMBER_TIERS.map((t) => (
                <tr key={t.id} className={t.id === tier.id ? 'bg-leaf/5' : ''}>
                  <td className="py-3 pr-4 font-medium">{t.name}</td>
                  <td className="py-3 pr-4 text-dark/70">≥ {t.minGrowth}</td>
                  <td className="py-3 text-dark/65">{t.benefits[0]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-center text-xs text-dark/45">
        积分、成长值与签到数据保存在本浏览器本地，换设备不同步；登录后可便于未来与账号绑定。
      </p>
    </div>
  );
}
