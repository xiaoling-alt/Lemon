/**
 * 商品详情 / 科普文章 / 服务说明等页面的树形评论（无限嵌套回复），仅存 localStorage。
 * 与 user testimonial 的点评数据分离。
 */

import { newLocalId, getGuestDisplayName } from '@/lib/review-interaction-storage';

export type EntityScope = 'product' | 'article' | 'service';

export type ThreadComment = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  likeCount: number;
  replies: ThreadComment[];
};

function storageKey(scope: EntityScope, entityId: string): string {
  return `lemon_thread_comments_${scope}_${entityId}`;
}

function likesStorageKey(scope: EntityScope, entityId: string): string {
  return `lemon_thread_likes_${scope}_${entityId}`;
}

export function normalizeThreadComment(c: ThreadComment): ThreadComment {
  const replies = Array.isArray(c.replies) ? c.replies.map(normalizeThreadComment) : [];
  return {
    ...c,
    likeCount: typeof c.likeCount === 'number' && c.likeCount >= 0 ? c.likeCount : 0,
    replies,
  };
}

export function loadThreadComments(scope: EntityScope, entityId: string): ThreadComment[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(storageKey(scope, entityId));
    if (!raw) return [];
    const data = JSON.parse(raw) as { comments?: ThreadComment[] };
    const list = Array.isArray(data.comments) ? data.comments : [];
    return list.map((c) => normalizeThreadComment(c as ThreadComment));
  } catch {
    return [];
  }
}

export function saveThreadComments(scope: EntityScope, entityId: string, comments: ThreadComment[]): void {
  localStorage.setItem(storageKey(scope, entityId), JSON.stringify({ comments }));
}

export function loadThreadMyLikes(scope: EntityScope, entityId: string): Record<string, true> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(likesStorageKey(scope, entityId));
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

export function saveThreadMyLikes(scope: EntityScope, entityId: string, map: Record<string, true>): void {
  localStorage.setItem(likesStorageKey(scope, entityId), JSON.stringify(map));
}

export function addReplyToThread(nodes: ThreadComment[], parentId: string, reply: ThreadComment): ThreadComment[] {
  return nodes.map((n) => {
    if (n.id === parentId) {
      return { ...n, replies: [...n.replies, reply] };
    }
    if (n.replies.length > 0) {
      return { ...n, replies: addReplyToThread(n.replies, parentId, reply) };
    }
    return n;
  });
}

export function bumpThreadLike(nodes: ThreadComment[], nodeId: string, delta: number): ThreadComment[] {
  return nodes.map((n) => {
    if (n.id === nodeId) {
      return { ...n, likeCount: Math.max(0, (n.likeCount ?? 0) + delta) };
    }
    if (n.replies.length > 0) {
      return { ...n, replies: bumpThreadLike(n.replies, nodeId, delta) };
    }
    return n;
  });
}

/** 评论条数（含所有层级回复） */
export function countThreadComments(nodes: ThreadComment[]): number {
  let total = 0;
  for (const n of nodes) {
    total += 1 + countThreadComments(n.replies);
  }
  return total;
}

export { newLocalId, getGuestDisplayName };
