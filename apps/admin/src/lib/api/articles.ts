import { apiRequest } from '@/lib/api/client';

export type ArticlePayload = {
  id: number;
  title: string;
  category: string;
  cover_image: string;
  content: string;
  author: string;
  tags: string[];
  is_published: boolean;
  views_count: number;
  likes_count: number;
  published_at?: string | null;
};

export type PagedArticlesPayload = {
  list: ArticlePayload[];
  total: number;
  page: number;
  pageSize: number;
};

export type ArticleWriteInput = {
  title: string;
  category: string;
  cover_image?: string;
  content: string;
  author?: string;
  tags?: string[];
  is_published?: boolean;
};

export function fetchArticles(params?: { page?: number; pageSize?: number; category?: string }) {
  const query = new URLSearchParams();
  query.set('includeUnpublished', 'true');
  query.set('page', String(params?.page ?? 1));
  query.set('pageSize', String(params?.pageSize ?? 20));
  if (params?.category?.trim()) query.set('category', params.category.trim());
  return apiRequest<PagedArticlesPayload>(`/articles?${query.toString()}`);
}

export function fetchArticleDetail(id: number) {
  return apiRequest<ArticlePayload>(`/articles/${id}?includeUnpublished=true`);
}

export function createArticle(body: ArticleWriteInput) {
  return apiRequest<ArticlePayload>('/articles', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function updateArticle(id: number, body: Partial<ArticleWriteInput>) {
  return apiRequest<ArticlePayload>(`/articles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export function deleteArticle(id: number) {
  return apiRequest<{ success: boolean }>(`/articles/${id}`, { method: 'DELETE' });
}
