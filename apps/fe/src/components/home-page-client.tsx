'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AuthNav from '@/components/auth-nav';
import SiteSearchForm from '@/components/site-search-form';
import WeekRecommendCarousel from '@/components/week-recommend-carousel';
import { addBundleToCart } from '@/lib/bundle-cart';
import { HOT_BUNDLES } from '@/lib/hot-bundles';
import {
  defaultArticles,
  defaultHomeCategories,
  fallbackHotProducts,
  type HomeArticleCard,
  type HomeCategoryCard,
  type HomeHotProduct,
} from '@/lib/home-data';
import { HOME_HERO_FALLBACK, onHomeHeroError, onProductCoverError } from '@/lib/product-cover-fallback';
import { USER_TESTIMONIALS_HOME } from '@/lib/user-testimonials';
import { useCartStore } from '@/stores/cart';
import NewsletterSubscribeForm from '@/components/newsletter-subscribe-form';
import { UserTestimonialCard } from '@/components/user-testimonial-card';

export type HomeInitialSnapshot = {
  categories: HomeCategoryCard[];
  hotProducts: HomeHotProduct[];
  articles: HomeArticleCard[];
  bannerTitle: string;
  heroImage: string;
};

const highlights = [
  { href: '/service/origin', title: '产地溯源', desc: '每一箱都可查看果园与采摘批次', icon: '📍' },
  { href: '/service/cold-chain', title: '顺丰冷链', desc: '核心城市次日达，锁住新鲜口感', icon: '🚚' },
  { href: '/service/guarantee', title: '坏果包赔', desc: '签收 24h 内异常反馈极速售后', icon: '🛡️' },
  { href: '/service/points', title: '会员积分', desc: '下单、签到、互动均可累计积分', icon: '🎁' },
] as const;

const steps = [
  { title: '挑选商品', desc: '按鲜果、饮品、零食分类快速选购' },
  { title: '下单支付', desc: '支持多种支付方式与优惠券叠加' },
  { title: '冷链发货', desc: '仓内分拣后快速发出，实时可追踪' },
  { title: '到手即享', desc: '收到后可直接食用或制作饮品甜点' },
];

const navItems = [
  { label: '首页', href: '#home', id: 'home' },
  { label: '商品', href: '#products', id: 'products' },
  { label: '科普', href: '#knowledge', id: 'knowledge' },
  { label: '品牌', href: '#about', id: 'about' },
];

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-10">
      <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-leaf">{eyebrow}</p>
      <h2 className="text-3xl font-display font-bold text-dark md:text-4xl">{title}</h2>
      <p className="mt-2 text-sm text-dark/55 md:text-base">{description}</p>
    </div>
  );
}

export default function HomePageClient({ initial }: { initial: HomeInitialSnapshot }) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('home');
  const [bundleBusyId, setBundleBusyId] = useState<string | null>(null);
  const [categories, setCategories] = useState<HomeCategoryCard[]>(
    initial.categories.length ? initial.categories : defaultHomeCategories,
  );
  const [hotProducts, setHotProducts] = useState<HomeHotProduct[]>(
    initial.hotProducts.length ? initial.hotProducts : fallbackHotProducts,
  );
  const [articles, setArticles] = useState<HomeArticleCard[]>(
    initial.articles.length ? initial.articles : defaultArticles,
  );
  const [bannerTitle, setBannerTitle] = useState(
    initial.bannerTitle || '新人专享：注册即领首单优惠券，部分商品限时 88 折',
  );
  const [heroImage, setHeroImage] = useState(initial.heroImage || HOME_HERO_FALLBACK);

  useEffect(() => {
    const sectionEls = navItems
      .map((item) => document.getElementById(item.id))
      .filter(Boolean) as HTMLElement[];

    function updateActiveSection() {
      const scrollY = window.scrollY + 120;
      let current = 'home';

      for (const section of sectionEls) {
        if (scrollY >= section.offsetTop) {
          current = section.id;
        }
      }

      setActiveSection(current);
    }

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  useEffect(() => {
    setCategories(initial.categories.length ? initial.categories : defaultHomeCategories);
    setHotProducts(initial.hotProducts.length ? initial.hotProducts : fallbackHotProducts);
    setArticles(initial.articles.length ? initial.articles : defaultArticles);
    setBannerTitle(initial.bannerTitle || '新人专享：注册即领首单优惠券，部分商品限时 88 折');
    setHeroImage(initial.heroImage || HOME_HERO_FALLBACK);
  }, [initial]);

  function getNavClass(id: string) {
    return activeSection === id
      ? 'text-leaf'
      : 'text-dark/70 transition hover:text-leaf';
  }

  async function handleBuyBundle(bundleId: string) {
    const bundle = HOT_BUNDLES.find((b) => b.id === bundleId);
    if (!bundle) return;
    if (typeof window !== 'undefined' && !localStorage.getItem('lemon_token')) {
      router.push(`/login?returnUrl=${encodeURIComponent('/')}`);
      return;
    }
    try {
      setBundleBusyId(bundleId);
      await addBundleToCart(bundle);
      await useCartStore.getState().loadCart();
      router.push('/cart');
    } catch (e) {
      alert(e instanceof Error ? e.message : '加入购物车失败，请稍后重试');
    } finally {
      setBundleBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-cream text-dark">
      <div className="border-b border-leaf/15 bg-gradient-to-r from-leaf to-leaf/85 px-6 py-2 text-center text-xs text-white md:text-sm">
        {bannerTitle}
      </div>
      <nav className="sticky top-0 z-50 border-b border-dark/10 bg-white/85 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-4">
          {/* 桌面：Logo → 导航 → 搜索（中间弹性）→ 购物车 / 账号 */}
          <div className="hidden items-center gap-5 md:flex lg:gap-6">
            <a href="#home" className="flex shrink-0 items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lemon text-lg text-white shadow-md">🍋</span>
              <span className="text-xl font-display font-bold">柠檬星球</span>
            </a>
            <div className="flex shrink-0 items-center gap-7 text-sm font-medium text-dark/70">
              {navItems.map((item) => (
                <a key={item.id} href={item.href} className={getNavClass(item.id)}>
                  {item.label}
                </a>
              ))}
            </div>
            <SiteSearchForm className="min-w-0 flex-1 max-w-md lg:max-w-xl" />
            <div className="shrink-0">
              <AuthNav />
            </div>
          </div>
          {/* 移动端：首行 Logo + 账号；搜索；底部横向锚点 */}
          <div className="flex flex-col gap-3 md:hidden">
            <div className="flex items-center justify-between gap-3">
              <a href="#home" className="flex shrink-0 items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lemon text-lg text-white shadow-md">🍋</span>
                <span className="text-xl font-display font-bold">柠檬星球</span>
              </a>
              <AuthNav />
            </div>
            <SiteSearchForm className="w-full min-w-0" />
            <div className="flex gap-4 overflow-x-auto border-t border-dark/10 pt-2 text-sm font-medium text-dark/70">
              {navItems.map((item) => (
                <a key={`m-${item.id}`} href={item.href} className={`shrink-0 ${getNavClass(item.id)}`}>
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <header id="home" className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 -top-20 h-72 w-72 rounded-full bg-lemon/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-20 h-72 w-72 rounded-full bg-leaf/15 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
          <div className="self-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-leaf/20 bg-white px-4 py-1.5 text-sm text-leaf">
              <span className="h-2 w-2 rounded-full bg-leaf" />
              2026 年新果季上新
            </div>
            <h1 className="text-4xl font-display font-bold leading-tight md:text-6xl">
              阳光的味道
              <br />
              <span className="text-leaf">从枝头到你手中</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-dark/65">
              来自四川安岳核心产区，甄选每一颗柠檬。我们把产地、物流和品质标准公开透明，确保你收到的新鲜看得见。
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-lemon/20 px-4 py-2 text-xs font-semibold text-dark">
              <span className="h-2 w-2 animate-pulse rounded-full bg-leaf" />
              限时活动：第 2 件 9 折，23:59 截止
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="rounded-full bg-leaf px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90">
                立即抢鲜购
              </Link>
              <Link href="/articles" className="rounded-full border border-dark/15 bg-white px-7 py-3 text-sm font-semibold text-dark transition hover:border-leaf hover:text-leaf">
                了解柠檬
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 rounded-2xl border border-dark/10 bg-white p-4 text-center">
              <div>
                <p className="text-2xl font-display font-bold">500+</p>
                <p className="text-xs text-dark/45">好评如潮</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold">30+</p>
                <p className="text-xs text-dark/45">柠檬品种</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold">48h</p>
                <p className="text-xs text-dark/45">新鲜直达</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-dark/10 bg-white px-3 py-1">源头直采</span>
              <span className="rounded-full border border-dark/10 bg-white px-3 py-1">冷链配送</span>
              <span className="rounded-full border border-dark/10 bg-white px-3 py-1">坏果包赔</span>
              <span className="rounded-full border border-dark/10 bg-white px-3 py-1">7x12 客服</span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-dark/10 bg-white p-2 shadow-2xl shadow-dark/10">
              <img
                src={heroImage}
                alt="新鲜柠檬"
                className="h-[420px] w-full rounded-2xl object-cover md:h-[560px]"
                onError={onHomeHeroError}
              />
            </div>
            <WeekRecommendCarousel />
          </div>
        </div>
      </header>

      <section className="mx-auto w-full max-w-7xl px-6 py-14">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {categories.map((cat) => (
              <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="rounded-2xl border border-dark/10 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-lemon/10"
            >
              <p className="mb-2 text-4xl">{cat.emoji}</p>
              <p className="font-semibold">{cat.name}</p>
              <p className="mt-1 text-xs text-dark/45">{cat.desc}</p>
              </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 pb-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {highlights.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-dark/10 bg-white p-5 shadow-sm outline-none ring-offset-2 transition hover:-translate-y-0.5 hover:border-leaf/25 hover:shadow-lg hover:shadow-leaf/10 focus-visible:ring-2 focus-visible:ring-leaf"
            >
              <p className="text-2xl transition group-hover:scale-105">{item.icon}</p>
              <h3 className="mt-2 font-semibold text-dark group-hover:text-leaf">{item.title}</h3>
              <p className="mt-1 text-sm text-dark/55">{item.desc}</p>
              <p className="mt-3 text-xs font-medium text-leaf/70 group-hover:text-leaf">了解详情 →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="rounded-3xl border border-lemon/30 bg-gradient-to-r from-lemon/25 via-white to-peach/25 p-6 md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-leaf">LIMITED OFFER</p>
              <h3 className="mt-2 text-2xl font-display font-bold md:text-3xl">新客专享：首单立减 12 元</h3>
              <p className="mt-2 text-sm text-dark/65">注册即领优惠券，下单满 69 元自动抵扣，可与部分活动叠加。</p>
            </div>
            <Link
              href="/offers/claim"
              className="inline-flex items-center justify-center rounded-full bg-leaf px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-leaf/20 transition hover:opacity-90"
            >
              立即领取优惠
            </Link>
          </div>
        </div>
      </section>

      <section id="products" className="mx-auto w-full max-w-7xl px-6 py-14">
        <div className="mb-10 flex items-start justify-between gap-4">
          <SectionTitle eyebrow="FEATURED PRODUCTS" title="热门商品" description="统一卡片系统与按钮风格，提升整体浏览一致性和购买意愿。" />
          <Link href="/products" className="mt-8 text-sm font-semibold text-leaf hover:underline">
            更多
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {hotProducts.map((product) => (
            <article
              key={product.id ? `p-${product.id}` : product.name}
              className="group overflow-hidden rounded-3xl border border-dark/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-lemon/10"
            >
              <Link href={product.id ? `/products/${product.id}` : '/products'} className="block">
                <div className="relative">
                  <img
                    src={product.img}
                    alt={product.name}
                    className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                    onError={(e) => onProductCoverError(e, product.category)}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-white">{product.tag}</span>
                </div>
              </Link>
              <div className="space-y-3 p-4">
                <div>
                  <p className="text-xs text-dark/40">{product.weight}</p>
                  <Link href={product.id ? `/products/${product.id}` : '/products'}>
                    <h3 className="mt-1 line-clamp-2 text-base font-semibold transition hover:text-leaf">{product.name}</h3>
                  </Link>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xl font-bold text-leaf">¥{product.price}</span>
                    <span className="ml-1 text-xs text-dark/30 line-through">¥{product.orig}</span>
                  </div>
                  <Link
                    href={product.id ? `/products/${product.id}` : '/products'}
                    className="rounded-full bg-leaf px-3 py-1.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    去购买
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 pb-16">
        <div className="mb-10 flex items-start justify-between gap-4">
          <SectionTitle
            eyebrow="BEST SELLER BUNDLES"
            title="热销组合推荐"
            description="一键加入购物车。保持组合内商品与加购时一致，按活动价（组合价）结算；若在购物车中改数量或删除其中商品，则该组合按各商品原价结算。"
          />
          <Link href="/products" className="mt-8 text-sm font-semibold text-leaf hover:underline">
            更多
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {HOT_BUNDLES.map((bundle) => (
            <article
              key={bundle.id}
              className="flex flex-col rounded-3xl border border-dark/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-lemon/10"
            >
              <span className="inline-flex w-fit rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-white">{bundle.badge}</span>
              <h3 className="mt-4 text-xl font-semibold">{bundle.name}</h3>
              <p className="mt-2 flex-1 text-sm text-dark/60">{bundle.desc}</p>
              <div className="mt-5 flex items-end gap-2">
                <span className="text-2xl font-bold text-leaf">¥{bundle.headlinePrice}</span>
                <span className="mb-1 text-sm text-dark/35 line-through">¥{bundle.headlineOrigin}</span>
              </div>
              <p className="mt-1 text-xs text-dark/45">参考价 · 购物车未改组合时按活动价，改动后按原价</p>
              <button
                type="button"
                disabled={bundleBusyId !== null}
                onClick={() => handleBuyBundle(bundle.id)}
                className="mt-5 block w-full rounded-full bg-dark px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-leaf disabled:opacity-60"
              >
                {bundleBusyId === bundle.id ? '加入中…' : '立即购买组合'}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="knowledge" className="bg-white py-16">
        <div className="mx-auto w-full max-w-7xl px-6">
          <div className="mb-10 flex items-start justify-between gap-4">
            <SectionTitle eyebrow="LEMON KNOWLEDGE" title="柠檬科普" description="科普与电商并行，建立内容信任与品牌记忆。" />
            <Link href="/articles" className="mt-8 text-sm font-semibold text-leaf hover:underline">
              更多
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.id}`}
                className="overflow-hidden rounded-3xl border border-dark/10 bg-cream shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-lemon/10"
              >
                <div className="relative">
                  <img
                    src={article.img}
                    alt={article.title}
                    className="h-52 w-full object-cover"
                    onError={(e) => {
                      const el = e.currentTarget;
                      if (el.dataset.fallback === '1') return;
                      el.dataset.fallback = '1';
                      el.src = 'https://picsum.photos/640/420?random=160';
                    }}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-leaf">{article.category}</span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold">{article.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-dark/55">{article.desc}</p>
                  <p className="mt-4 text-xs text-dark/40">阅读量 {article.views}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 py-16">
        <SectionTitle eyebrow="HOW IT WORKS" title="下单流程" description="把复杂供应链变成清晰透明的 4 步购买体验。" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article key={step.title} className="relative rounded-2xl border border-dark/10 bg-white p-5 shadow-sm">
              <span className="absolute right-4 top-4 text-3xl font-display font-bold text-dark/10">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-dark/55">{step.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-b from-white via-cream/40 to-white py-16">
        <div className="pointer-events-none absolute -right-24 top-20 h-56 w-56 rounded-full bg-lemon/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-10 h-48 w-48 rounded-full bg-leaf/10 blur-3xl" />
        <div className="relative mx-auto w-full max-w-7xl px-6">
          <div className="mb-10 flex items-start justify-between gap-4">
            <SectionTitle
              eyebrow="CUSTOMER VOICES"
              title="用户口碑"
              description="真实用户反馈、评分与复购记录，让每次下单都更安心。"
            />
            <Link href="/reviews" className="mt-8 text-sm font-semibold text-leaf hover:underline">
              更多
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {USER_TESTIMONIALS_HOME.map((item) => (
              <UserTestimonialCard key={item.id} item={item} asLink />
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="px-6 py-16">
        <div className="mx-auto w-full max-w-5xl rounded-3xl bg-gradient-to-br from-leaf to-leaf/85 px-8 py-12 text-center text-white shadow-xl shadow-leaf/25">
          <p className="text-xs tracking-[0.2em] text-white/75">LEMON PLANET</p>
          <h3 className="mt-3 text-3xl font-display font-bold md:text-4xl">第一口，就知道不一样</h3>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/85 md:text-base">
            每一颗柠檬都来自阳光充足的土地，人工采摘精选。把复杂供应链简化成稳定品质，只为让你买得放心、吃得安心。
          </p>
          <a href="#products" className="mt-8 inline-flex rounded-full bg-white px-8 py-3 text-sm font-semibold text-leaf transition hover:opacity-90">
            去看看热销商品
          </a>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 pb-16">
        <div className="flex min-w-0 flex-col gap-8 rounded-3xl border border-dark/10 bg-white p-8 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs tracking-[0.2em] text-leaf">WEEKLY FRESH NEWS</p>
            <h3 className="mt-2 text-2xl font-display font-bold md:text-3xl">订阅每周鲜果与食谱灵感</h3>
            <p className="mt-2 text-sm text-dark/60">第一时间获取新品上架、限时活动和饮品搭配建议。</p>
          </div>
          <NewsletterSubscribeForm />
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 pb-16">
        <div className="grid gap-4 rounded-2xl border border-dark/10 bg-white p-5 text-center md:grid-cols-4">
          <p className="text-sm text-dark/70">🚚 满 69 元包邮</p>
          <p className="text-sm text-dark/70">✅ 坏果包赔</p>
          <p className="text-sm text-dark/70">🔁 7 天无忧售后</p>
          <p className="text-sm text-dark/70">💬 专属客服在线</p>
        </div>
      </section>

      <footer className="bg-dark py-10 text-white/70">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 text-sm md:flex-row">
          <p>© 2026 柠檬星球 LemonPlanet. 保留所有权利。</p>
          <div className="flex items-center gap-4 text-white/80">
            <a href="#" className="transition hover:text-lemon">配送说明</a>
            <a href="#" className="transition hover:text-lemon">退换政策</a>
            <a href="#" className="transition hover:text-lemon">联系客服</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
