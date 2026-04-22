'use client';

import Link from 'next/link';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { UserTestimonialCard } from '@/components/user-testimonial-card';
import {
  getGuestDisplayName,
  loadMyLikesForReview,
  loadReviewPoints,
  newLocalId,
  type ReviewPoint,
  saveMyLikesForReview,
  saveReviewPoints,
} from '@/lib/review-interaction-storage';
import type { UserTestimonial } from '@/lib/user-testimonials';

export default function ReviewDetailClient({ testimonial }: { testimonial: UserTestimonial }) {
  const [points, setPoints] = useState<ReviewPoint[]>([]);
  const [mounted, setMounted] = useState(false);
  const [pointText, setPointText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [myLikes, setMyLikes] = useState<Record<string, true>>({});
  const [author, setAuthor] = useState('访客');

  useEffect(() => {
    setMounted(true);
    setAuthor(getGuestDisplayName());
    setPoints(loadReviewPoints(testimonial.id));
    setMyLikes(loadMyLikesForReview(testimonial.id));
  }, [testimonial.id]);

  useEffect(() => {
    function onSync(e: Event) {
      const ce = e as CustomEvent<{ reviewId?: string }>;
      if (ce.detail?.reviewId !== testimonial.id) return;
      setPoints(loadReviewPoints(testimonial.id));
      setMyLikes(loadMyLikesForReview(testimonial.id));
    }
    window.addEventListener('lemon-review-points-changed', onSync);
    return () => window.removeEventListener('lemon-review-points-changed', onSync);
  }, [testimonial.id]);

  const persist = useCallback(
    (next: ReviewPoint[]) => {
      setPoints(next);
      saveReviewPoints(testimonial.id, next);
    },
    [testimonial.id],
  );

  function onSubmitPoint(e: FormEvent) {
    e.preventDefault();
    const t = pointText.trim();
    if (!t) return;
    const row: ReviewPoint = {
      id: newLocalId(),
      author,
      text: t,
      createdAt: new Date().toISOString(),
      likeCount: 0,
      replies: [],
    };
    persist([row, ...points]);
    setPointText('');
  }

  function onSubmitReply(commentId: string, e: FormEvent) {
    e.preventDefault();
    const raw = replyDrafts[commentId]?.trim() ?? '';
    if (!raw) return;
    const reply = {
      id: newLocalId(),
      author,
      text: raw,
      createdAt: new Date().toISOString(),
    };
    const next = points.map((p) =>
      p.id === commentId ? { ...p, replies: [...p.replies, reply] } : p,
    );
    persist(next);
    setReplyDrafts((d) => ({ ...d, [commentId]: '' }));
  }

  function toggleLike(pointId: string) {
    const wasLiked = Boolean(myLikes[pointId]);
    const delta = wasLiked ? -1 : 1;
    const nextPoints = points.map((p) =>
      p.id === pointId
        ? { ...p, likeCount: Math.max(0, (p.likeCount ?? 0) + delta) }
        : p,
    );
    persist(nextPoints);
    const nextMy: Record<string, true> = { ...myLikes };
    if (wasLiked) {
      delete nextMy[pointId];
    } else {
      nextMy[pointId] = true;
    }
    setMyLikes(nextMy);
    saveMyLikesForReview(testimonial.id, nextMy);
  }

  function formatTime(iso: string) {
    try {
      const d = new Date(iso);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch {
      return iso;
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-3xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <Link
          href="/reviews"
          className="inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
        >
          ← 返回评论列表
        </Link>
        <Link href="/" className="text-sm font-medium text-dark/55 hover:text-leaf hover:underline">
          首页
        </Link>
      </div>

      <UserTestimonialCard item={testimonial} asLink={false} publisherReplyMode="anchor-same" />

      <section
        id="review-comment-form"
        className="mt-10 scroll-mt-24 rounded-2xl border border-dark/10 bg-white p-6 shadow-sm"
      >
        <h2 className="font-display text-lg font-bold text-dark">发表点评</h2>
        <p className="mt-1 text-xs text-dark/50">
          对这条用户评价发表你的看法（当前以浏览器本地保存，换设备不互通）。你的昵称：<span className="font-medium text-dark/70">{author}</span>
        </p>
        <form onSubmit={onSubmitPoint} className="mt-4 space-y-3">
          <textarea
            value={pointText}
            onChange={(e) => setPointText(e.target.value)}
            rows={4}
            placeholder="写下你的点评，例如：同意、补充体验或友善建议…"
            className="w-full resize-y rounded-xl border border-dark/15 bg-cream/50 px-4 py-3 text-sm outline-none transition focus:border-leaf focus:ring-2 focus:ring-leaf/20"
          />
          <button
            type="submit"
            disabled={!pointText.trim()}
            className="rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-leaf/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            发布点评
          </button>
        </form>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-bold text-dark">点评与回复</h2>
        <p className="mt-1 text-xs text-dark/50">
          {mounted ? (points.length ? `共 ${points.length} 条点评` : '暂无点评，来做第一个吧。') : '加载中…'}
        </p>
        <ul className="mt-6 space-y-6">
          {points.map((p) => (
            <li key={p.id} className="rounded-2xl border border-dark/10 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-dark">{p.author}</span>
                <time className="text-xs text-dark/45" dateTime={p.createdAt}>
                  {formatTime(p.createdAt)}
                </time>
              </div>
              <p className="mt-2 text-sm leading-7 text-dark/80">{p.text}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLike(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    myLikes[p.id]
                      ? 'border-rose-300 bg-rose-50 text-rose-600'
                      : 'border-dark/15 bg-cream/80 text-dark/60 hover:border-leaf/40 hover:text-leaf'
                  }`}
                  aria-pressed={Boolean(myLikes[p.id])}
                >
                  <span className="text-[13px] leading-none" aria-hidden>
                    {myLikes[p.id] ? '♥' : '♡'}
                  </span>
                  <span>{p.likeCount ?? 0}</span>
                  <span className="sr-only">点赞</span>
                </button>
              </div>

              {p.replies.length > 0 ? (
                <ul className="mt-4 space-y-3 border-l-2 border-leaf/25 pl-4">
                  {p.replies.map((r) => (
                    <li key={r.id} className="rounded-lg bg-cream/60 px-3 py-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-leaf">{r.author}</span>
                        <time className="text-[11px] text-dark/40" dateTime={r.createdAt}>
                          {formatTime(r.createdAt)}
                        </time>
                      </div>
                      <p className="mt-1 text-sm text-dark/75">{r.text}</p>
                    </li>
                  ))}
                </ul>
              ) : null}

              <form
                onSubmit={(e) => onSubmitReply(p.id, e)}
                className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end"
              >
                <input
                  type="text"
                  value={replyDrafts[p.id] ?? ''}
                  onChange={(e) => setReplyDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                  placeholder="回复这条点评…"
                  className="min-w-0 flex-1 rounded-xl border border-dark/15 bg-white px-3 py-2 text-sm outline-none focus:border-leaf"
                />
                <button
                  type="submit"
                  disabled={!(replyDrafts[p.id]?.trim())}
                  className="shrink-0 rounded-full border-2 border-leaf bg-white px-4 py-2 text-sm font-semibold text-leaf transition hover:bg-leaf hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  回复
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
