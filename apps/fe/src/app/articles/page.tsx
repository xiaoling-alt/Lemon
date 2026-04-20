'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArticlePayload, fetchArticles, fetchCategories } from '@/lib/api';

export default function ArticlesPage() {
  const [articles, setArticles] = useState<ArticlePayload[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'hot'>('latest');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(9);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories('article')
      .then((res) => setCategories(res.map((item) => item.name)))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchArticles(activeCategory || undefined, page, pageSize, sortBy)
      .then((res) => {
        setArticles(res.list);
        setTotal(res.total);
      })
      .catch((e) => {
        const msg = e instanceof Error ? e.message : '文章加载失败';
        setError(
          msg === 'Failed to fetch'
            ? `${msg}：无法连接后端（常见原因：3000 端口上的 Nest 未启动）。请在仓库根目录执行 pnpm dev 或另开终端执行 pnpm dev:api；并保证 PostgreSQL 已启动、迁移已执行。apps/fe 的 NEXT_PUBLIC_API_BASE_URL 需指向该 API（默认 http://localhost:3000/api/v1）。`
            : msg,
        );
      })
      .finally(() => setLoading(false));
  }, [activeCategory, page, pageSize, sortBy]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function handleChangeCategory(category: string) {
    setActiveCategory(category);
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-cream px-6 py-10 text-dark">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">柠檬科普文章</h1>
            <p className="mt-1 text-sm text-dark/60">精选种植、营养、食谱等实用内容</p>
          </div>
          <Link href="/" className="rounded-full border border-dark/15 px-4 py-2 text-sm hover:border-leaf hover:text-leaf">
            返回首页
          </Link>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleChangeCategory('')}
            className={`rounded-full px-4 py-1.5 text-sm ${activeCategory ? 'bg-white' : 'bg-leaf text-white'}`}
          >
            全部
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleChangeCategory(category)}
              className={`rounded-full px-4 py-1.5 text-sm ${activeCategory === category ? 'bg-leaf text-white' : 'bg-white'}`}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSortBy('latest');
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-sm ${sortBy === 'latest' ? 'bg-dark text-white' : 'bg-white'}`}
          >
            最新文章
          </button>
          <button
            type="button"
            onClick={() => {
              setSortBy('hot');
              setPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-sm ${sortBy === 'hot' ? 'bg-dark text-white' : 'bg-white'}`}
          >
            热门文章
          </button>
        </div>

        {loading ? <p className="text-sm text-dark/60">加载中...</p> : null}
        {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}

        <div className="grid gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <article key={article.id} className="overflow-hidden rounded-3xl border border-dark/10 bg-white shadow-sm">
              <Link href={`/articles/${article.id}`}>
                <img
                  src={article.cover_image || 'https://picsum.photos/640/420?random=16'}
                  alt={article.title}
                  className="h-52 w-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://picsum.photos/640/420?random=160';
                  }}
                />
              </Link>
              <div className="space-y-3 p-5">
                <span className="rounded-full bg-leaf/10 px-3 py-1 text-xs text-leaf">{article.category}</span>
                <Link href={`/articles/${article.id}`} className="block text-lg font-semibold hover:text-leaf">
                  {article.title}
                </Link>
                <p className="line-clamp-2 text-sm text-dark/60">{article.content}</p>
                <p className="text-xs text-dark/45">作者：{article.author} · 阅读 {article.views_count}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-full border border-dark/15 bg-white px-4 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            上一页
          </button>
          <span className="text-sm text-dark/70">
            第 {page} / {totalPages} 页
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="rounded-full border border-dark/15 bg-white px-4 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            下一页
          </button>
        </div>
      </div>
    </main>
  );
}
