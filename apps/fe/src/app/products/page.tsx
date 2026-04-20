import type { Metadata } from 'next';
import type { CategoryPayload, PagedProductsPayload } from '@/lib/api';
import { serverFetchJson } from '@/lib/server-api';
import ProductsPageClient from './products-page-client';

const PAGE_SIZE = 12;

type SearchProps = { searchParams: Record<string, string | string[] | undefined> };

function first(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? '';
  return v ?? '';
}

export async function generateMetadata({ searchParams }: SearchProps): Promise<Metadata> {
  const q = first(searchParams.q).trim();
  const cat = first(searchParams.category).trim();
  if (q) return { title: `搜索「${q}」- 商品商城 | 柠檬星球` };
  if (cat) return { title: `${cat} - 商品商城 | 柠檬星球` };
  return { title: '商品商城 | 柠檬星球', description: '安岳柠檬、饮品与零食，产地直发。' };
}

export default async function ProductsPage({ searchParams }: SearchProps) {
  const activeCategory = first(searchParams.category);
  const q = first(searchParams.q);
  const page = Math.max(1, parseInt(first(searchParams.page) || '1', 10) || 1);

  const params = new URLSearchParams();
  if (activeCategory) params.set('category', activeCategory);
  if (q.trim()) params.set('q', q.trim());
  params.set('page', String(page));
  params.set('pageSize', String(PAGE_SIZE));

  let initial: PagedProductsPayload = {
    list: [],
    total: 0,
    page,
    pageSize: PAGE_SIZE,
  };
  let initialCategoryNames: string[] = [];
  try {
    const [paged, cats] = await Promise.all([
      serverFetchJson<PagedProductsPayload>(`/products?${params.toString()}`),
      serverFetchJson<CategoryPayload[]>(`/categories?type=product`),
    ]);
    initial = paged;
    initialCategoryNames = cats.map((c) => c.name);
  } catch {
    // 首屏由服务端尽力填充；接口不可用时客户端仍可按分类名空数组降级
  }

  return <ProductsPageClient initial={initial} initialCategoryNames={initialCategoryNames} />;
}
