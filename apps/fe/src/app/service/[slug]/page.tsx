import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import EntityCommentThread from '@/components/entity-comment-thread';
import { getTrustPage, TRUST_SLUGS, trustPageHasComments } from '@/lib/trust-service-pages';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return TRUST_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const page = getTrustPage(params.slug);
  if (!page) return { title: '服务说明 | 柠檬星球' };
  return {
    title: `${page.title} | 柠檬星球`,
    description: page.heroLead.slice(0, 120),
  };
}

export default function TrustServicePage({ params }: Props) {
  const content = getTrustPage(params.slug);
  if (!content) notFound();

  return (
    <main className="min-h-screen bg-cream text-dark">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-leaf/10 via-cream to-transparent" />

      <div className="relative mx-auto w-full max-w-3xl px-6 py-10 md:py-14">
        <nav className="mb-8 flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-4 py-2 font-semibold text-leaf shadow-sm transition hover:bg-leaf hover:text-white"
          >
            ← 返回首页
          </Link>
          <span className="text-dark/35">/</span>
          <span className="text-dark/55">服务说明</span>
        </nav>

        <header className="rounded-3xl border border-dark/10 bg-white p-8 shadow-lg shadow-dark/5 md:p-10">
          <p className="text-xs font-semibold tracking-[0.25em] text-leaf">{content.eyebrow}</p>
          <div className="mt-4 flex flex-wrap items-start gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-lemon/30 to-leaf/20 text-3xl shadow-inner" aria-hidden>
              {content.icon}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{content.title}</h1>
              <p className="mt-4 text-base leading-8 text-dark/70">{content.heroLead}</p>
            </div>
          </div>
        </header>

        <div className="mt-10 space-y-10">
          {content.sections.map((sec, i) => (
            <section
              key={sec.heading}
              className="rounded-2xl border border-dark/10 bg-white p-6 shadow-sm md:p-8"
            >
              <h2 className="flex items-center gap-3 font-display text-xl font-bold text-dark md:text-2xl">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-leaf/15 text-sm font-bold text-leaf">
                  {i + 1}
                </span>
                {sec.heading}
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-8 text-dark/75 md:text-base">
                {sec.body.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
              {sec.list && sec.list.length > 0 ? (
                <ul className="mt-6 space-y-3 rounded-xl border border-leaf/15 bg-leaf/5 px-5 py-4 text-sm text-dark/80 md:text-base">
                  {sec.list.map((li) => (
                    <li key={li} className="flex gap-3 leading-7">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" aria-hidden />
                      <span>{li}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {sec.note ? (
                <p className="mt-6 rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-xs leading-6 text-amber-950/85 md:text-sm">
                  {sec.note}
                </p>
              ) : null}
            </section>
          ))}
        </div>

        {trustPageHasComments(content.slug) ? (
          <div className="mt-12">
            <EntityCommentThread scope="service" entityId={content.slug} />
          </div>
        ) : null}

        <div className="mt-12 rounded-2xl border border-dark/10 bg-gradient-to-br from-white to-cream/80 p-6 text-center shadow-inner">
          <p className="text-sm text-dark/55">还有疑问？下单前后都可联系在线客服，我们为你说明规则与进度。</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-leaf/20 transition hover:opacity-90"
            >
              去逛逛商品
            </Link>
            <Link
              href="/#about"
              className="inline-flex rounded-full border-2 border-dark/15 bg-white px-6 py-2.5 text-sm font-semibold text-dark/80 transition hover:border-leaf hover:text-leaf"
            >
              回到品牌区
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
