'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import EntityCommentThread from '@/components/entity-comment-thread';
import {
  ArticlePayload,
  fetchArticleDetail,
  fetchArticles,
  increaseArticleViews,
} from '@/lib/api';

export default function ArticleDetailPage() {
  const params = useParams<{ id: string }>();
  const [article, setArticle] = useState<ArticlePayload | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<ArticlePayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const viewedRef = useRef(false);

  useEffect(() => {
    if (!params?.id) return;
    fetchArticleDetail(params.id)
      .then(async (res) => {
        setArticle(res);
        const related = await fetchArticles(res.category, 1, 6, 'hot');
        const sliced = (related.list || []).filter((a) => String(a.id) !== String(res.id)).slice(0, 3);
        setRelatedArticles(sliced);
        if (!viewedRef.current) {
          viewedRef.current = true;
          const updated = await increaseArticleViews(params.id);
          setArticle(updated);
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : '文章详情加载失败'))
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return <main className="min-h-screen bg-cream px-6 py-10 text-dark">加载中...</main>;
  }

  if (error || !article) {
    return (
      <main className="min-h-screen bg-cream px-6 py-10 text-dark">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error || '文章不存在'}</p>
      </main>
    );
  }

  const articleHtml = useMemo(() => {
    const content = article.content || '';
    if (/<[a-z][\s\S]*>/i.test(content)) {
      return DOMPurify.sanitize(content);
    }
    return DOMPurify.sanitize(content.replace(/\n/g, '<br/>'));
  }, [article.content]);

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <article className="mx-auto w-full max-w-4xl rounded-3xl border border-dark/10 bg-white p-6 md:p-8">
        <div className="mb-4">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 rounded-full border border-leaf/30 bg-leaf px-4 py-2 text-sm font-semibold text-white shadow-md shadow-leaf/20 transition hover:-translate-y-0.5 hover:bg-leaf/90"
          >
            <span>←</span>
            <span>返回文章列表</span>
          </Link>
        </div>
        <h1 className="mt-4 text-3xl font-display font-bold">{article.title}</h1>
        <p className="mt-3 text-sm text-dark/50">
          {article.category} · 作者 {article.author} · 阅读 {article.views_count}
        </p>
        <img
          src={article.cover_image || 'https://picsum.photos/960/480?random=19'}
          alt={article.title}
          className="mt-6 h-72 w-full rounded-2xl object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = 'https://picsum.photos/960/480?random=190';
          }}
        />
        <div
          className="prose prose-sm mt-6 max-w-none text-base leading-8 text-dark/80"
          dangerouslySetInnerHTML={{ __html: articleHtml }}
        />

        <section className="mt-10 rounded-2xl border border-dark/10 bg-cream/40 p-5">
          <h2 className="font-display text-xl font-bold text-dark">相关推荐</h2>
          <p className="mt-1 text-xs text-dark/55">同分类热门内容，继续了解更多柠檬知识。</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {relatedArticles.map((rel) => (
              <Link key={rel.id} href={`/articles/${rel.id}`} className="overflow-hidden rounded-2xl border border-dark/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <img
                  src={rel.cover_image || 'https://picsum.photos/420/260?random=31'}
                  alt={rel.title}
                  className="h-32 w-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://picsum.photos/420/260?random=311';
                  }}
                />
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-semibold text-dark">{rel.title}</p>
                  <p className="mt-1 text-xs text-dark/50">{rel.category} · 阅读 {rel.views_count}</p>
                </div>
              </Link>
            ))}
            {relatedArticles.length === 0 ? <p className="text-sm text-dark/50">暂无相关推荐</p> : null}
          </div>
        </section>

        <div className="mt-10">
          <EntityCommentThread scope="article" entityId={String(article.id)} />
        </div>
      </article>
    </main>
  );
}
