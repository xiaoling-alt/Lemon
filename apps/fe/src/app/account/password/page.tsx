'use client';

import Link from 'next/link';
import { useState } from 'react';
import { changePassword } from '@/lib/api';

export default function AccountPasswordPage() {
  const [current, setCurrent] = useState('');
  const [nextPwd, setNextPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (nextPwd.length < 6) {
      setMessage({ ok: false, text: '新密码至少 6 位' });
      return;
    }
    if (nextPwd !== confirm) {
      setMessage({ ok: false, text: '两次输入的新密码不一致' });
      return;
    }
    try {
      setSubmitting(true);
      await changePassword(current, nextPwd);
      setMessage({ ok: true, text: '密码已更新，请使用新密码登录。' });
      setCurrent('');
      setNextPwd('');
      setConfirm('');
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : '修改失败' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Link href="/account" className="text-sm text-leaf hover:underline">
        ← 返回个人中心
      </Link>
      <h2 className="mt-4 text-2xl font-display font-bold">修改密码</h2>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border border-dark/10 bg-white p-6 shadow-sm">
        <label className="block text-sm">
          <span className="text-dark/70">当前密码</span>
          <input
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className="mt-1 w-full rounded-xl border border-dark/15 px-3 py-2.5 text-sm outline-none focus:border-leaf"
            autoComplete="current-password"
            required
          />
        </label>
        <label className="block text-sm">
          <span className="text-dark/70">新密码</span>
          <input
            type="password"
            value={nextPwd}
            onChange={(e) => setNextPwd(e.target.value)}
            className="mt-1 w-full rounded-xl border border-dark/15 px-3 py-2.5 text-sm outline-none focus:border-leaf"
            autoComplete="new-password"
            required
            minLength={6}
          />
        </label>
        <label className="block text-sm">
          <span className="text-dark/70">确认新密码</span>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1 w-full rounded-xl border border-dark/15 px-3 py-2.5 text-sm outline-none focus:border-leaf"
            autoComplete="new-password"
            required
            minLength={6}
          />
        </label>
        {message ? (
          <p className={`text-sm ${message.ok ? 'text-leaf' : 'text-red-600'}`}>{message.text}</p>
        ) : null}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-leaf py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {submitting ? '提交中...' : '保存新密码'}
        </button>
      </form>
    </div>
  );
}
