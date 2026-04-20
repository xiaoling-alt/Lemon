/** 单条「点评」及其嵌套回复（仅存浏览器 localStorage，无后端时用于演示） */

export type ReviewReply = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
};

export type ReviewPoint = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  /** 点赞数（本地统计） */
  likeCount: number;
  replies: ReviewReply[];
};

function key(reviewId: string): string {
  return `lemon_review_points_${reviewId}`;
}

function likesKey(reviewId: string): string {
  return `lemon_review_point_likes_${reviewId}`;
}

/** 与点评 id 区分：表示对「原评价发布者」本条口碑的点赞 */
export const PUBLISHER_LIKE_ID = '__publisher__' as const;

type StoredReviewBlob = {
  comments?: ReviewPoint[];
  publisherLikeCount?: number;
};

function normalizePoint(p: ReviewPoint): ReviewPoint {
  return {
    ...p,
    likeCount: typeof p.likeCount === 'number' && p.likeCount >= 0 ? p.likeCount : 0,
    replies: Array.isArray(p.replies) ? p.replies : [],
  };
}

function readPayload(reviewId: string): { comments: ReviewPoint[]; publisherLikeCount: number } {
  if (typeof window === 'undefined') return { comments: [], publisherLikeCount: 0 };
  try {
    const raw = localStorage.getItem(key(reviewId));
    if (!raw) return { comments: [], publisherLikeCount: 0 };
    const data = JSON.parse(raw) as StoredReviewBlob;
    const list = Array.isArray(data.comments) ? data.comments : [];
    const publisherLikeCount =
      typeof data.publisherLikeCount === 'number' && data.publisherLikeCount >= 0 ? data.publisherLikeCount : 0;
    return {
      comments: list.map((c) => normalizePoint(c as ReviewPoint)),
      publisherLikeCount,
    };
  } catch {
    return { comments: [], publisherLikeCount: 0 };
  }
}

function writePayload(reviewId: string, next: { comments: ReviewPoint[]; publisherLikeCount: number }): void {
  localStorage.setItem(
    key(reviewId),
    JSON.stringify({
      comments: next.comments,
      publisherLikeCount: next.publisherLikeCount,
    }),
  );
}

export function loadReviewPoints(reviewId: string): ReviewPoint[] {
  return readPayload(reviewId).comments;
}

export function getPublisherLikeCount(reviewId: string): number {
  return readPayload(reviewId).publisherLikeCount;
}

export function savePublisherLikeCount(reviewId: string, publisherLikeCount: number): void {
  const { comments } = readPayload(reviewId);
  writePayload(reviewId, { comments, publisherLikeCount: Math.max(0, publisherLikeCount) });
}

/** 当前浏览器对该条用户评价下、各点评是否已点赞（仅本地） */
export function loadMyLikesForReview(reviewId: string): Record<string, true> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(likesKey(reviewId));
    if (!raw) return {};
    const o = JSON.parse(raw) as Record<string, boolean>;
    if (typeof o !== 'object' || !o) return {};
    const out: Record<string, true> = {};
    for (const k of Object.keys(o)) {
      if (o[k]) out[k] = true;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveMyLikesForReview(reviewId: string, map: Record<string, true>): void {
  localStorage.setItem(likesKey(reviewId), JSON.stringify(map));
}

export function saveReviewPoints(reviewId: string, comments: ReviewPoint[]): void {
  const { publisherLikeCount } = readPayload(reviewId);
  writePayload(reviewId, { comments, publisherLikeCount });
}

export function newLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 稳定访客昵称，便于区分多条点评 */
export function getGuestDisplayName(): string {
  if (typeof window === 'undefined') return '访客';
  let seq = localStorage.getItem('lemon_guest_seq');
  if (!seq) {
    seq = String(Math.floor(1000 + Math.random() * 9000));
    localStorage.setItem('lemon_guest_seq', seq);
  }
  return `访客${seq}`;
}
