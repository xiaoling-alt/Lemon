'use client';

import { type FormEvent, useState } from 'react';
import { subscribeEmail } from '@/lib/newsletter-storage';

export default function NewsletterSubscribeForm() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'warn' | 'err'; text: string } | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setFeedback({ tone: 'err', text: '请先填写邮箱地址。' });
      return;
    }

    setBusy(true);
    window.setTimeout(() => {
      const r = subscribeEmail(trimmed);
      setBusy(false);
      if (!r.ok) {
        setFeedback({ tone: 'err', text: '邮箱格式不正确，请检查后重试。' });
        return;
      }
      if (r.duplicate) {
        setFeedback({ tone: 'warn', text: '该邮箱已订阅过啦，感谢支持！' });
        return;
      }
      setFeedback({ tone: 'ok', text: '订阅成功！新品与活动我们会通过邮件告知（演示数据仅存本机浏览器）。' });
      setEmail('');
    }, 180);
  }

  return (
    <div className="w-full min-w-0 shrink-0 md:mt-0 md:w-auto md:max-w-[min(100%,20rem)]">
      <form
        onSubmit={onSubmit}
        className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-2"
      >
        <label htmlFor="newsletter-email" className="sr-only">
          邮箱
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={busy}
          placeholder="输入你的邮箱"
          className="w-full min-w-0 rounded-full border border-dark/15 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-leaf focus:ring-2 focus:ring-leaf/20 disabled:opacity-60 sm:w-[12rem] sm:max-w-full"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full shrink-0 rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy ? '提交中…' : '订阅'}
        </button>
      </form>
      {feedback ? (
        <p
          role="status"
          className={`mt-2 text-xs leading-relaxed sm:text-right ${
            feedback.tone === 'ok'
              ? 'text-emerald-700'
              : feedback.tone === 'warn'
                ? 'text-amber-800'
                : 'text-red-600'
          }`}
        >
          {feedback.text}
        </p>
      ) : (
        <p className="mt-2 text-[11px] text-dark/40 sm:text-right">仅供演示：订阅记录保存在当前浏览器。</p>
      )}
    </div>
  );
}
