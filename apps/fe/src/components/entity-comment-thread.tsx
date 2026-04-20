'use client';

import { type Dispatch, type FormEvent, type SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import {
  addReplyToThread,
  bumpThreadLike,
  countThreadComments,
  getGuestDisplayName,
  loadThreadComments,
  loadThreadMyLikes,
  newLocalId,
  saveThreadComments,
  saveThreadMyLikes,
  type EntityScope,
  type ThreadComment,
} from '@/lib/entity-thread-comments-storage';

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
  onToggleLike: (nodeId: string) => void;
  onSubmitReply: (parentId: string, e: FormEvent) => void;
}) {
  return (
    <li className={depth > 0 ? 'mt-3 border-l-2 border-leaf/20 pl-3' : ''}>
      <div className="rounded-xl border border-dark/10 bg-white px-3 py-3 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-dark">{node.author}</span>
          <time className="text-[11px] text-dark/40" dateTime={node.createdAt}>
            {formatTime(node.createdAt)}
          </time>
        </div>
        <p className="mt-2 text-sm leading-7 text-dark/80">{node.text}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <LikeButton
            count={node.likeCount ?? 0}
            liked={Boolean(myLikes[node.id])}
            onToggle={() => onToggleLike(node.id)}
          />
        </div>
        <form
          onSubmit={(e) => onSubmitReply(node.id, e)}
          className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <input
            type="text"
            value={replyDrafts[node.id] ?? ''}
            onChange={(e) => setReplyDrafts((d) => ({ ...d, [node.id]: e.target.value }))}
            placeholder="回复这条评论…"
            className="min-w-0 flex-1 rounded-lg border border-dark/12 bg-cream/40 px-2.5 py-1.5 text-xs outline-none focus:border-leaf"
          />
          <button
            type="submit"
            disabled={!(replyDrafts[node.id]?.trim())}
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
  const [mounted, setMounted] = useState(false);
  const [rootText, setRootText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const author = useMemo(() => getGuestDisplayName(), []);

  useEffect(() => {
    setMounted(true);
    setNodes(loadThreadComments(scope, entityId));
    setMyLikes(loadThreadMyLikes(scope, entityId));
    setRootText('');
    setReplyDrafts({});
  }, [scope, entityId]);

  const persist = useCallback(
    (next: ThreadComment[]) => {
      setNodes(next);
      saveThreadComments(scope, entityId, next);
    },
    [scope, entityId],
  );

  const onToggleLike = useCallback(
    (nodeId: string) => {
      const wasLiked = Boolean(myLikes[nodeId]);
      const delta = wasLiked ? -1 : 1;
      persist(bumpThreadLike(nodes, nodeId, delta));
      const nextMy: Record<string, true> = { ...myLikes };
      if (wasLiked) delete nextMy[nodeId];
      else nextMy[nodeId] = true;
      setMyLikes(nextMy);
      saveThreadMyLikes(scope, entityId, nextMy);
    },
    [nodes, myLikes, persist, scope, entityId],
  );

  function onSubmitRoot(e: FormEvent) {
    e.preventDefault();
    const t = rootText.trim();
    if (!t) return;
    const row: ThreadComment = {
      id: newLocalId(),
      author,
      text: t,
      createdAt: new Date().toISOString(),
      likeCount: 0,
      replies: [],
    };
    persist([row, ...nodes]);
    setRootText('');
  }

  function onSubmitReply(parentId: string, e: FormEvent) {
    e.preventDefault();
    const raw = replyDrafts[parentId]?.trim() ?? '';
    if (!raw) return;
    const reply: ThreadComment = {
      id: newLocalId(),
      author,
      text: raw,
      createdAt: new Date().toISOString(),
      likeCount: 0,
      replies: [],
    };
    persist(addReplyToThread(nodes, parentId, reply));
    setReplyDrafts((d) => ({ ...d, [parentId]: '' }));
  }

  const total = countThreadComments(nodes);

  return (
    <section className={`rounded-3xl border border-dark/10 bg-white shadow-sm ${className}`}>
      <div className="border-b border-dark/10 bg-gradient-to-r from-leaf/8 via-white to-peach/10 px-6 py-5 md:px-8">
        <h2 className="font-display text-xl font-bold text-dark md:text-2xl">评论</h2>
        <p className="mt-1 text-sm text-dark/50">
          {mounted ? (total ? `共 ${total} 条` : '暂无评论，来抢沙发吧。') : '加载中…'}
          <span className="text-dark/40"> · 数据仅保存在本浏览器</span>
        </p>
        <p className="mt-1 text-xs text-dark/45">
          你的昵称：<span className="font-medium text-dark/65">{author}</span>
        </p>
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
