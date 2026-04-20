import HomePageClient, { type HomeInitialSnapshot } from '@/components/home-page-client';
import type { ArticlePayload, BannerPayload, CategoryPayload, ProductPayload } from '@/lib/api';
import {
  defaultArticles,
  defaultHomeCategories,
  fallbackHotProducts,
  mapApiProductToHotCard,
  mapArticlesToHome,
  mapCategoriesToHome,
} from '@/lib/home-data';
import { HOME_HERO_FALLBACK } from '@/lib/product-cover-fallback';
import { serverFetchJson } from '@/lib/server-api';

function pickHeroImageUrl(banners: { image_url?: string }[]): string {
  const url = banners[0]?.image_url?.trim();
  if (!url || url.toLowerCase().includes('picsum.photos')) return HOME_HERO_FALLBACK;
  return url;
}

async function loadHomeInitial(): Promise<HomeInitialSnapshot> {
  const empty: HomeInitialSnapshot = {
    categories: [],
    hotProducts: [],
    articles: [],
    bannerTitle: '',
    heroImage: '',
  };
  try {
    const [categoryRes, bannerRes, hotRes, articleRes] = await Promise.all([
      serverFetchJson<CategoryPayload[]>(`/categories?type=${encodeURIComponent('product')}`).catch(() => []),
      serverFetchJson<BannerPayload[]>(`/banners?position=${encodeURIComponent('home_top')}`).catch(() => []),
      serverFetchJson<ProductPayload[]>(`/products/hot?limit=8`).catch(() => []),
      serverFetchJson<{ list: ArticlePayload[] }>(
        `/articles?page=1&pageSize=3`,
      ).catch(() => ({ list: [] as ArticlePayload[] })),
    ]);

    const bannerTitle =
      bannerRes.length > 0 ? bannerRes[0].title : '新人专享：注册即领首单优惠券，部分商品限时 88 折';
    const heroImage = bannerRes.length > 0 ? pickHeroImageUrl(bannerRes) : HOME_HERO_FALLBACK;

    return {
      categories: categoryRes.length ? mapCategoriesToHome(categoryRes) : defaultHomeCategories,
      hotProducts: hotRes.length ? hotRes.slice(0, 8).map(mapApiProductToHotCard) : fallbackHotProducts,
      articles:
        articleRes.list?.length ? mapArticlesToHome(articleRes.list) : defaultArticles,
      bannerTitle,
      heroImage,
    };
  } catch {
    return {
      ...empty,
      categories: defaultHomeCategories,
      hotProducts: fallbackHotProducts,
      articles: defaultArticles,
      bannerTitle: '新人专享：注册即领首单优惠券，部分商品限时 88 折',
      heroImage: HOME_HERO_FALLBACK,
    };
  }
}

export default async function HomePage() {
  const initial = await loadHomeInitial();
  return <HomePageClient initial={initial} />;
}
