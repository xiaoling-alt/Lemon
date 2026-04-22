'use client';

import { type Dispatch, type FormEvent, type SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import { getGuestDisplayName } from '@/lib/entity-thread-comments-storage';
import {
  createEntityComment,
  fetchEntityComments,
  toggleEntityCommentLike,
  type CommentNodePayload,
} from '@/lib/api';

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return iso;
  }
}

function LikeButton({
  count,
  liked,
  onToggle,
}: {
  count: number;
  liked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
        liked
          ? 'border-rose-300 bg-rose-50 text-rose-600'
          : 'border-dark/12 bg-cream/80 text-dark/55 hover:border-leaf/35 hover:text-leaf'
      }`}
      aria-pressed={liked}
      aria-label={liked ? '取消点赞' : '点赞'}
    >
      <span className="text-[12px] leading-none" aria-hidden>
        {liked ? '♥' : '♡'}
      </span>
      <span>{count}</span>
    </button>
  );
}

type EntityScope = 'product' | 'article' | 'service';
type ThreadComment = CommentNodePayload;

function CommentBlock({
  node,
  depth,
  myLikes,
  replyDrafts,
  setReplyDrafts,
  onToggleLike,
  onSubmitReply,
}: {
  node: ThreadComment;
  depth: number;
  myLikes: Record<string, true>;
  replyDrafts: Record<string, string>;
  setReplyDrafts: Dispatch<SetStateAction<Record<string, string>>>;
  onToggleLike: (nodeId: number) => void;
  onSubmitReply: (parentId: string, e: FormEvent) => void;
}) {
  return (
    <li className={depth > 0 ? 'mt-3 border-l-2 border-leaf/20 pl-3' : ''}>
      <div className="rounded-xl border border-dark/10 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-dark">{node.author}</span>
          <time className="text-[11px] text-dark/40" dateTime={node.created_at}>
            {formatTime(node.created_at)}
          </time>
        </div>
        <p className="mt-2 text-sm leading-7 text-dark/80">{node.text}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <LikeButton
            count={node.like_count ?? 0}
            liked={Boolean(myLikes[String(node.id)])}
            onToggle={() => onToggleLike(node.id)}
          />
        </div>
        <form
          onSubmit={(e) => onSubmitReply(String(node.id), e)}
          className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <input
            type="text"
            value={replyDrafts[String(node.id)] ?? ''}
            onChange={(e) => setReplyDrafts((d) => ({ ...d, [String(node.id)]: e.target.value }))}
            placeholder="回复这条评论…"
            className="min-w-0 flex-1 rounded-lg border border-dark/12 bg-cream/40 px-2.5 py-1.5 text-xs outline-none focus:border-leaf"
          />
          <button
            type="submit"
            disabled={!(replyDrafts[String(node.id)]?.trim())}
            className="shrink-0 rounded-full border border-leaf bg-white px-3 py-1.5 text-xs font-semibold text-leaf transition hover:bg-leaf hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            回复
          </button>
        </form>
      </div>
      {node.replies.length > 0 ? (
        <ul className="mt-2 list-none space-y-0 p-0">
          {node.replies.map((r) => (
            <CommentBlock
              key={r.id}
              node={r}
              depth={depth + 1}
              myLikes={myLikes}
              replyDrafts={replyDrafts}
              setReplyDrafts={setReplyDrafts}
              onToggleLike={onToggleLike}
              onSubmitReply={onSubmitReply}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

type Props = {
  scope: EntityScope;
  /** 商品 id 或文章 id 的字符串形式 */
  entityId: string;
  className?: string;
};

export default function EntityCommentThread({ scope, entityId, className = '' }: Props) {
  const [nodes, setNodes] = useState<ThreadComment[]>([]);
  const [myLikes, setMyLikes] = useState<Record<string, true>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rootText, setRootText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [author, setAuthor] = useState('访客');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchEntityComments(scope, entityId);
      setNodes(rows);
      const likes: Record<string, true> = {};
      const walk = (arr: ThreadComment[]) => {
        arr.forEach((n) => {
          if (n.liked) likes[String(n.id)] = true;
          if (n.replies?.length) walk(n.replies);
        });
      };
      walk(rows);
      setMyLikes(likes);
    } catch (e) {
      setError(e instanceof Error ? e.message : '评论加载失败');
    } finally {
      setLoading(false);
    }
  }, [scope, entityId]);

  useEffect(() => {
    setAuthor(getGuestDisplayName());
    setRootText('');
    setReplyDrafts({});
    void load();
  }, [scope, entityId, load]);

  useEffect(() => {
    function onRealtime(e: Event) {
      const ce = e as CustomEvent<{ type?: string; payload?: Record<string, unknown> }>;
      if (ce.detail?.type !== 'comments.updated') return;
      const payload = ce.detail.payload ?? {};
      if (payload.scope === scope && String(payload.entity_id ?? '') === entityId) {
        void load();
      }
    }
    window.addEventListener('lemon-realtime', onRealtime);
    return () => window.removeEventListener('lemon-realtime', onRealtime);
  }, [scope, entityId, load]);

  async function onSubmitRoot(e: FormEvent) {
    e.preventDefault();
    const t = rootText.trim();
    if (!t) return;
    try {
      await createEntityComment({
        scope,
        entity_id: entityId,
        text: t,
      });
      setRootText('');
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : '发布评论失败，请先登录');
    }
  }

  async function onSubmitReply(parentId: string, e: FormEvent) {
    e.preventDefault();
    const raw = replyDrafts[parentId]?.trim() ?? '';
    if (!raw) return;
    try {
      await createEntityComment({
        scope,
        entity_id: entityId,
        text: raw,
        parent_id: Number(parentId),
      });
      setReplyDrafts((d) => ({ ...d, [parentId]: '' }));
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : '回复失败，请先登录');
    }
  }

  const onToggleLike = useCallback(async (nodeId: number) => {
    try {
      const result = await toggleEntityCommentLike(nodeId);
      setNodes((prev) => {
        const patch = (arr: ThreadComment[]): ThreadComment[] =>
          arr.map((n) => {
            if (n.id === nodeId) return { ...n, like_count: result.like_count };
            if (n.replies?.length) return { ...n, replies: patch(n.replies) };
            return n;
          });
        return patch(prev);
      });
      setMyLikes((prev) => {
        const next = { ...prev };
        if (result.liked) next[String(nodeId)] = true;
        else delete next[String(nodeId)];
        return next;
      });
    } catch (e) {
      alert(e instanceof Error ? e.message : '点赞失败，请先登录');
    }
  }, []);

  const total = useMemo(() => {
    const walk = (arr: ThreadComment[]): number =>
      arr.reduce((sum, n) => sum + 1 + walk(n.replies || []), 0);
    return walk(nodes);
  }, [nodes]);

  return (
    <section className={`rounded-3xl border border-dark/10 bg-white shadow-sm ${className}`}>
      <div className="border-b border-dark/10 bg-gradient-to-r from-leaf/8 via-white to-peach/10 px-6 py-5 md:px-8">
        <h2 className="font-display text-xl font-bold text-dark md:text-2xl">评论</h2>
        <p className="mt-1 text-sm text-dark/50">
          {loading ? '加载中…' : total ? `共 ${total} 条` : '暂无评论，来抢沙发吧。'}
          <span className="text-dark/40"> · 数据跨端同步</span>
        </p>
        <p className="mt-1 text-xs text-dark/45">
          你的昵称：<span className="font-medium text-dark/65">{author}</span>
        </p>
        {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      </div>

      <div className="px-6 py-6 md:px-8">
        <form onSubmit={onSubmitRoot} className="space-y-3">
          <textarea
            value={rootText}
            onChange={(e) => setRootText(e.target.value)}
            rows={3}
            placeholder="写下你的看法…"
            className="w-full resize-y rounded-xl border border-dark/12 bg-cream/50 px-4 py-3 text-sm outline-none transition focus:border-leaf focus:ring-2 focus:ring-leaf/20"
          />
          <button
            type="submit"
            disabled={!rootText.trim()}
            className="rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-leaf/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            发布评论
          </button>
        </form>

        <ul className="mt-8 list-none space-y-4 p-0">
          {nodes.map((n) => (
            <CommentBlock
              key={n.id}
              node={n}
              depth={0}
              myLikes={myLikes}
              replyDrafts={replyDrafts}
              setReplyDrafts={setReplyDrafts}
              onToggleLike={onToggleLike}
              onSubmitReply={onSubmitReply}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
