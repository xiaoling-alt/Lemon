'use client';

import Link from 'next/link';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  getGuestDisplayName,
  getPublisherLikeCount,
  loadMyLikesForReview,
  loadReviewPoints,
  newLocalId,
  PUBLISHER_LIKE_ID,
  type ReviewPoint,
  saveMyLikesForReview,
  savePublisherLikeCount,
  saveReviewPoints,
} from '@/lib/review-interaction-storage';

export type PublisherReplyMode = 'inline' | 'anchor-same' | 'anchor-navigate';

type Props = {
  reviewId: string;
  /** 回复：列表内快捷输入 / 本页锚点 / 跳转详情锚点 */
  replyMode: PublisherReplyMode;
};

function dispatchPointsChanged(reviewId: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('lemon-review-points-changed', { detail: { reviewId } }));
}

export default function TestimonialPublisherBar({ reviewId, replyMode }: Props) {
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [author, setAuthor] = useState('访客');

  const refreshFromStorage = useCallback(() => {
    setLikeCount(getPublisherLikeCount(reviewId));
    const m = loadMyLikesForReview(reviewId);
    setLiked(Boolean(m[PUBLISHER_LIKE_ID]));
  }, [reviewId]);

  useEffect(() => {
    setMounted(true);
    setAuthor(getGuestDisplayName());
    refreshFromStorage();
  }, [refreshFromStorage]);

  function togglePublisherLike() {
    const was = liked;
    const nextCount = Math.max(0, likeCount + (was ? -1 : 1));
    savePublisherLikeCount(reviewId, nextCount);
    setLikeCount(nextCount);
    const prev = loadMyLikesForReview(reviewId);
    const nextMy: Record<string, true> = { ...prev };
    if (was) delete nextMy[PUBLISHER_LIKE_ID];
    else nextMy[PUBLISHER_LIKE_ID] = true;
    saveMyLikesForReview(reviewId, nextMy);
    setLiked(!was);
  }

  function onSubmitInlineReply(e: FormEvent) {
    e.preventDefault();
    const t = replyText.trim();
    if (!t) return;
    const row: ReviewPoint = {
      id: newLocalId(),
      author,
      text: t,
      createdAt: new Date().toISOString(),
      likeCount: 0,
      replies: [],
    };
    const comments = loadReviewPoints(reviewId);
    saveReviewPoints(reviewId, [row, ...comments]);
    setReplyText('');
    dispatchPointsChanged(reviewId);
  }

  const replyAnchor =
    replyMode === 'anchor-same' ? (
      <a
        href="#review-comment-form"
        className="rounded-full border border-leaf/40 bg-white px-3 py-1.5 text-xs font-semibold text-leaf transition hover:bg-leaf hover:text-white"
      >
        回复 Ta
      </a>
    ) : replyMode === 'anchor-navigate' ? (
      <Link
        href={`/reviews/${reviewId}#review-comment-form`}
        className="rounded-full border border-leaf/40 bg-white px-3 py-1.5 text-xs font-semibold text-leaf transition hover:bg-leaf hover:text-white"
      >
        回复 Ta
      </Link>
    ) : null;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-dark/45">评价发布者</span>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            togglePublisherLike();
          }}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            liked
              ? 'border-rose-300 bg-rose-50 text-rose-600'
              : 'border-dark/12 bg-white text-dark/60 hover:border-leaf/35 hover:text-leaf'
          }`}
          aria-pressed={liked}
          aria-label={liked ? '取消点赞' : '点赞'}
        >
          <span className="text-[13px] leading-none" aria-hidden>
            {liked ? '♥' : '♡'}
          </span>
          <span>{mounted ? likeCount : '—'}</span>
        </button>
        {replyMode !== 'inline' ? replyAnchor : null}
      </div>

      {replyMode === 'inline' ? (
        <form
          onSubmit={onSubmitInlineReply}
          className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md sm:flex-row sm:items-center"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="回复这条评价…"
            className="min-w-0 flex-1 rounded-xl border border-dark/12 bg-white px-3 py-2 text-xs outline-none focus:border-leaf"
          />
          <button
            type="submit"
            disabled={!replyText.trim()}
            className="shrink-0 rounded-full bg-leaf px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            回复
          </button>
        </form>
      ) : null}
    </div>
  );
}
