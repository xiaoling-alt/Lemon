'use client';

import Link from 'next/link';
import { type SyntheticEvent, useEffect, useMemo, useState } from 'react';
import { ArticlePayload, ProductPayload, ProductSkuPayload, fetchArticles, fetchProductDetail } from '@/lib/api';
import { fallbackCoverForCategory, onProductCoverError, productListCoverSrc } from '@/lib/product-cover-fallback';
import EntityCommentThread from '@/components/entity-comment-thread';
import { useCartStore } from '@/stores/cart';

const REAL_SHOT_COUNT = 5;

/** 按分类配置的实拍主题图（柠檬电商：鲜果 / 饮品 / 零食 / 护肤），与商品 ID 组合后凑满 5 张 */
const REAL_SHOT_BY_CATEGORY: Record<string, string[]> = {
  鲜果: [
    'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&q=80',
    'https://images.unsplash.com/photo-1590502593747-42a996133562?w=800&q=80',
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&q=80',
    'https://images.unsplash.com/photo-1513553404607-988bf2703777?w=800&q=80',
    'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=800&q=80',
    'https://images.unsplash.com/photo-1590502593747-42a996133562?w=800&q=80',
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&q=80',
    'https://images.unsplash.com/photo-1513553404607-988bf2703777?w=800&q=80',
  ],
  饮品: [
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
    'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
    'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=800&q=80',
    'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=800&q=80',
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&q=80',
    'https://images.unsplash.com/photo-1464306076886-da185f6a9d05?w=800&q=80',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
    'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
  ],
  零食: [
    'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80',
    'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=800&q=80',
    'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=800&q=80',
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80',
    'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&q=80',
    'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=800&q=80',
    'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=800&q=80',
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80',
  ],
  护肤: [
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
    'https://images.unsplash.com/photo-1617897903246-719242758050?w=800&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&q=80',
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80',
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80',
  ],
};

const REAL_SHOT_FALLBACK_POOL = REAL_SHOT_BY_CATEGORY['鲜果'];

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 种子或历史数据中的随机占位图，不参与展示，避免与商品不符 */
function isPlaceholderImageUrl(url: string): boolean {
  const u = url.toLowerCase();
  return u.includes('picsum.photos') || u.includes('placeholder.com') || u.includes('via.placeholder');
}

function buildGalleryImages(product: ProductPayload): string[] {
  const raw = [product.cover_image, ...(product.images || [])].filter(
    (u): u is string => typeof u === 'string' && u.length > 0,
  );
  const uniqueFromApi: string[] = [];
  const seen = new Set<string>();
  for (const u of raw) {
    if (!seen.has(u)) {
      seen.add(u);
      uniqueFromApi.push(u);
    }
  }
  const trustedFromApi = uniqueFromApi.filter((u) => !isPlaceholderImageUrl(u));

  const pool = REAL_SHOT_BY_CATEGORY[product.category] ?? REAL_SHOT_FALLBACK_POOL;
  const themed = seededShuffle(pool, Number(product.id) || 0);
  const out: string[] = [];
  const used = new Set<string>();
  for (const u of trustedFromApi) {
    if (out.length >= REAL_SHOT_COUNT) break;
    if (used.has(u)) continue;
    used.add(u);
    out.push(u);
  }
  for (const u of themed) {
    if (out.length >= REAL_SHOT_COUNT) break;
    if (used.has(u)) continue;
    used.add(u);
    out.push(u);
  }
  let fill = 0;
  while (out.length < REAL_SHOT_COUNT && themed.length > 0) {
    out.push(themed[fill % themed.length]);
    fill += 1;
  }
  return out.slice(0, REAL_SHOT_COUNT);
}

function StarRating({ value }: { value: number }) {
  const v = Math.min(5, Math.max(0, Number.isFinite(value) ? value : 0));
  const full = Math.round(v);
  return (
    <div className="flex items-center gap-1" title={`评分 ${v.toFixed(1)} / 5`}>
      <span className="flex text-amber-400">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < full ? 'text-amber-400' : 'text-dark/15'}>
            ★
          </span>
        ))}
      </span>
      <span className="text-sm font-medium text-dark/70">{v.toFixed(1)}</span>
    </div>
  );
}

/** 与 seed 中 SKU specs 的英文 key 对应；未知 key 仍原样展示 */
const SPEC_LABEL_ZH: Record<string, string> = {
  origin: '产地',
  weight: '重量',
  pack: '包装',
  scene: '适用场景',
  size: '规格',
  pieces: '片数',
};

function specLabelZh(key: string): string {
  return SPEC_LABEL_ZH[key] ?? key;
}

function SpecsTable({ specs }: { specs: Record<string, unknown> | undefined }) {
  const entries = Object.entries(specs || {}).filter(
    ([, val]) => val !== undefined && val !== null && String(val).length > 0,
  );
  if (!entries.length) return null;
  return (
    <div className="mt-4 rounded-2xl border border-dark/10 bg-cream/80 px-4 py-3">
      <p className="text-xs font-semibold text-dark/50">规格参数</p>
      <dl className="mt-2 grid gap-2 sm:grid-cols-2">
        {entries.map(([k, val]) => (
          <div key={k} className="flex gap-2 text-sm">
            <dt className="shrink-0 text-dark/45">{specLabelZh(k)}</dt>
            <dd className="text-dark/85">{String(val)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function getCategoryGuides(category: string): { icon: string; title: string; body: string }[] {
  const map: Record<string, { icon: string; title: string; body: string }[]> = {
    鲜果: [
      {
        icon: '🧊',
        title: '储存建议',
        body: '收到后建议冷藏或置于阴凉通风处，避免暴晒与潮湿；与其他气味重的食物分开存放。',
      },
      {
        icon: '🍋',
        title: '食用建议',
        body: '可泡水、入菜、烘焙；胃酸过多或空腹时请酌情减量，儿童需在成人看护下食用。',
      },
    ],
    饮品: [
      {
        icon: '☕',
        title: '冲饮提示',
        body: '建议按包装说明的水温与比例冲泡；加冰或冷藏后口感更清爽。',
      },
      {
        icon: '📅',
        title: '开封与保质期',
        body: '开封后请密封防潮，并在包装标注期限内饮用完毕。',
      },
    ],
    零食: [
      {
        icon: '📦',
        title: '保存方式',
        body: '密封避光保存，开封后尽快食用；儿童与老人请注意咀嚼与适量。',
      },
    ],
    护肤: [
      {
        icon: '✨',
        title: '使用建议',
        body: '首次使用建议在耳后小范围试用；避开眼周与破损皮肤，出现不适请停用。',
      },
      {
        icon: '💧',
        title: '存放说明',
        body: '置于阴凉干燥处，避免高温与阳光直射；置于儿童不易触及处。',
      },
    ],
  };
  return (
    map[category] ?? [
      {
        icon: '📋',
        title: '使用说明',
        body: '请按商品包装与说明使用，如有疑问可联系在线客服。',
      },
    ]
  );
}

function splitDetailParagraphs(text: string): string[] {
  const t = text.trim();
  if (!t) return [];
  const byBlank = t.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  if (byBlank.length > 1) return byBlank;
  return t.split('\n').map((s) => s.trim()).filter(Boolean);
}

const REAL_SHOT_LABELS = ['主图展示', '细节实拍', '包装参考', '场景搭配', '色泽特写'];

function imgFallback(e: SyntheticEvent<HTMLImageElement>, seed: number) {
  const el = e.currentTarget;
  if (el.dataset.fallback === '1') return;
  el.dataset.fallback = '1';
  el.src = `https://picsum.photos/800/800?random=${seed}`;
}

function RealShotGallery({ productName, gallery }: { productName: string; gallery: string[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const shots = gallery.slice(0, REAL_SHOT_COUNT);
  const [hero, ...rest] = shots;
  const labels = REAL_SHOT_LABELS;

  useEffect(() => {
    if (lightbox === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowLeft' && shots.length > 1) {
        setLightbox((i) => (i === null ? null : (i - 1 + shots.length) % shots.length));
      }
      if (e.key === 'ArrowRight' && shots.length > 1) {
        setLightbox((i) => (i === null ? null : (i + 1) % shots.length));
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, gallery.length]);

  useEffect(() => {
    if (lightbox === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [lightbox]);

  if (!hero) return null;

  return (
    <>
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-white shadow-sm">产地实拍</span>
          <span className="rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-xs font-medium text-leaf">
            自然光 / 实物拍摄
          </span>
          <span className="rounded-full border border-dark/10 bg-white px-3 py-1 text-xs text-dark/65">所见即所得</span>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-dark/55">
          多角度呈现商品真实状态；因显示器、光线与批次差异，色泽可能与实物略有差别，请以到手实物为准。
        </p>
      </div>

      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setLightbox(0)}
          className="group relative w-full overflow-hidden rounded-3xl border border-dark/10 bg-cream text-left shadow-lg shadow-dark/5 ring-1 ring-dark/5 transition hover:ring-leaf/30"
        >
          <div className="relative aspect-[16/10] max-h-[min(420px,78vh)] w-full md:aspect-[21/9] md:max-h-[380px]">
            <img
              src={hero}
              alt={`${productName} — ${labels[0]}`}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
              onError={(e) => imgFallback(e, 11)}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
              aria-hidden
            />
            <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-3 p-4 md:p-5">
              <div>
                <span className="inline-flex rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-dark shadow-sm backdrop-blur-sm">
                  {labels[0]}
                </span>
                <p className="mt-2 max-w-md text-sm font-medium text-white drop-shadow-md">点击查看高清大图</p>
              </div>
              <span className="rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                点击放大
              </span>
            </div>
          </div>
        </button>

        {rest.length > 0 ? (
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-dark/45">更多角度</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {rest.map((src, i) => {
                const globalIdx = i + 1;
                const label = labels[globalIdx % labels.length];
                return (
                  <button
                    key={`${src}-${globalIdx}`}
                    type="button"
                    onClick={() => setLightbox(globalIdx)}
                    className="group relative aspect-square overflow-hidden rounded-2xl border border-dark/10 bg-cream text-left shadow-md ring-1 ring-dark/5 transition hover:-translate-y-0.5 hover:ring-leaf/35"
                  >
                    <img
                      src={src}
                      alt={`${productName} — ${label}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      onError={(e) => imgFallback(e, globalIdx + 20)}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-80" />
                    <span className="absolute bottom-2 left-2 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                      {label}
                    </span>
                    <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-dark opacity-0 shadow group-hover:opacity-100">
                      放大
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <p className="text-center text-xs text-dark/40">
          共 {shots.length} 张实拍图 · 点击缩略图查看大图 · 大图右上角 ✕ 关闭 · 键盘 ← → 切换 · Esc 关闭
        </p>
      </div>

      {lightbox !== null ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="图片预览"
          onClick={() => setLightbox(null)}
        >
          {shots.length > 1 ? (
            <>
              <button
                type="button"
                className="absolute left-2 top-1/2 z-[110] flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white backdrop-blur-md transition hover:bg-white/25 md:left-6"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((lightbox - 1 + shots.length) % shots.length);
                }}
                aria-label="上一张"
              >
                ‹
              </button>
              <button
                type="button"
                className="absolute right-2 top-1/2 z-[110] flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-2xl text-white backdrop-blur-md transition hover:bg-white/25 md:right-6"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((lightbox + 1) % shots.length);
                }}
                aria-label="下一张"
              >
                ›
              </button>
            </>
          ) : null}
          <div
            className="relative inline-block max-h-[88vh] max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="absolute right-2 top-2 z-[120] flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl font-light leading-none text-dark shadow-lg ring-1 ring-black/15 transition hover:bg-slate-100"
              onClick={() => setLightbox(null)}
              aria-label="关闭"
            >
              ×
            </button>
            <img
              src={shots[lightbox]}
              alt={`${productName} 预览 ${lightbox + 1}/${shots.length}`}
              className="block max-h-[88vh] max-w-[min(96vw,1200px)] rounded-lg object-contain shadow-2xl"
              onError={(e) => imgFallback(e, lightbox + 40)}
            />
            <p className="pointer-events-none absolute bottom-0 left-0 right-0 rounded-b-lg bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-8 text-center text-sm text-white/90">
              {labels[lightbox % labels.length]} · {lightbox + 1} / {shots.length}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

function ProductGraphicSection({
  product,
  gallery,
  selectedSkuName,
}: {
  product: ProductPayload;
  gallery: string[];
  selectedSkuName?: string;
}) {
  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];
  const guides = getCategoryGuides(product.category);
  const detailParas = product.detail?.trim() ? splitDetailParagraphs(product.detail) : [];
  const showGalleryStrip = gallery.length > 0;

  return (
    <section className="mt-12 overflow-hidden rounded-3xl border border-dark/10 bg-white shadow-sm">
      <div className="border-b border-dark/10 bg-gradient-to-r from-leaf/8 via-white to-peach/10 px-6 py-5 md:px-8">
        <h2 className="font-display text-2xl font-bold text-dark">图文详情</h2>
        <p className="mt-1 text-sm text-dark/50">实拍展示 · 商品说明 · 购买须知</p>
      </div>

      <div className="space-y-0">
        {showGalleryStrip ? (
          <div className="border-b border-dark/10 px-6 py-6 md:px-8">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-dark/70">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-dark/10" aria-hidden />
              <span>实拍展示</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-dark/10" aria-hidden />
            </h3>
            <RealShotGallery productName={product.name} gallery={gallery} />
          </div>
        ) : null}

        <div className="border-b border-dark/10 px-6 py-6 md:px-8">
          <h3 className="text-sm font-semibold text-dark/70">商品亮点</h3>
          <div className="mt-4 rounded-2xl border-l-4 border-leaf bg-gradient-to-r from-leaf/5 to-transparent px-5 py-4">
            <p className="text-lg font-medium leading-8 text-dark md:text-xl">
              {product.description || '精选好物，品质看得见。'}
            </p>
            {tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-leaf/30 bg-white px-3 py-1 text-xs font-medium text-leaf shadow-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {detailParas.length > 0 ? (
          <div className="border-b border-dark/10 px-6 py-6 md:px-8">
            <h3 className="text-sm font-semibold text-dark/70">详细说明</h3>
            <div className="mt-4 space-y-4">
              {detailParas.map((para, idx) => (
                <p key={idx} className="text-base leading-8 text-dark/80">
                  {para}
                </p>
              ))}
            </div>
          </div>
        ) : null}

        <div className="border-b border-dark/10 px-6 py-6 md:px-8">
          <h3 className="text-sm font-semibold text-dark/70">分类指南</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {guides.map((g) => (
              <div
                key={g.title}
                className="rounded-2xl border border-dark/10 bg-cream/60 p-4 transition hover:border-leaf/30 hover:shadow-md"
              >
                <p className="flex items-center gap-2 font-semibold text-dark">
                  <span className="text-xl" aria-hidden>
                    {g.icon}
                  </span>
                  {g.title}
                </p>
                <p className="mt-2 text-sm leading-7 text-dark/70">{g.body}</p>
              </div>
            ))}
          </div>
        </div>

        {selectedSkuName ? (
          <div className="border-b border-dark/10 px-6 py-4 md:px-8">
            <p className="text-center text-sm text-dark/55">
              当前所选规格：
              <span className="font-semibold text-dark">{selectedSkuName}</span>
            </p>
          </div>
        ) : null}

        <div className="bg-amber-50/80 px-6 py-5 md:px-8">
          <p className="flex flex-wrap items-start gap-2 text-sm leading-7 text-amber-950/85">
            <span className="shrink-0 rounded-md bg-amber-200/80 px-2 py-0.5 text-xs font-semibold text-amber-900">
              温馨提示
            </span>
            <span>
              生鲜与护肤类商品因批次、光线与显示器差异，实物可能与图片略有不同；请以收到实物为准。如有质量问题，请在签收后按平台规则申请售后。
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default function ProductDetailClient({
  productId,
  initialProduct,
}: {
  productId: string;
  initialProduct: ProductPayload | null;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const [product, setProduct] = useState<ProductPayload | null>(initialProduct);
  const [selectedSku, setSelectedSku] = useState<ProductSkuPayload | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState('');
  const [imgIdx, setImgIdx] = useState(0);
  const [relatedArticles, setRelatedArticles] = useState<ArticlePayload[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (initialProduct) {
        setProduct(initialProduct);
        const activeSku = initialProduct.skus.find((sku) => sku.is_active) || null;
        setSelectedSku(activeSku);
        setQuantity(1);
        setError('');
        setLoading(false);
        setImgIdx(0);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await fetchProductDetail(productId);
        if (cancelled) return;
        setProduct(res);
        const activeSku = res.skus.find((sku) => sku.is_active) || null;
        setSelectedSku(activeSku);
        setQuantity(1);
        setImgIdx(0);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '商品详情加载失败');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [productId, initialProduct]);

  useEffect(() => {
    if (!product?.category) {
      setRelatedArticles([]);
      return;
    }
    const categoryMap: Record<string, string[]> = {
      鲜果: ['百科', '营养'],
      饮品: ['食谱', '百科'],
      零食: ['食谱', '营养'],
      护肤: ['营养', '百科'],
    };
    const targets = categoryMap[product.category] || ['百科'];
    let cancelled = false;
    async function loadRelated() {
      try {
        const chunks = await Promise.all(
          targets.map((cat) => fetchArticles(cat, 1, 6, 'hot').catch(() => ({ list: [] as ArticlePayload[] }))),
        );
        if (cancelled) return;
        const merged = chunks.flatMap((x) => x.list || []);
        const dedup = new Map<number, ArticlePayload>();
        merged.forEach((row) => {
          if (!dedup.has(row.id)) dedup.set(row.id, row);
        });
        setRelatedArticles(Array.from(dedup.values()).slice(0, 3));
      } catch {
        if (!cancelled) setRelatedArticles([]);
      }
    }
    void loadRelated();
    return () => {
      cancelled = true;
    };
  }, [product?.category]);

  const gallery = useMemo(() => (product ? buildGalleryImages(product) : []), [product]);
  const mainImage =
    gallery[imgIdx] ||
    (product ? productListCoverSrc(product.cover_image, product.category) : '');

  const displayPrice = useMemo(() => {
    if (!selectedSku) return '--';
    return Number(selectedSku.sale_price).toFixed(2);
  }, [selectedSku]);

  const listPrice = useMemo(() => {
    if (!selectedSku) return '--';
    return Number(selectedSku.price).toFixed(2);
  }, [selectedSku]);

  const maxQty = useMemo(() => {
    if (!selectedSku) return 1;
    return Math.max(1, Math.min(selectedSku.stock, 99));
  }, [selectedSku]);

  const ratingNum = useMemo(() => Number(product?.rating ?? 0), [product?.rating]);

  useEffect(() => {
    setQuantity((q) => Math.min(Math.max(1, q), maxQty));
  }, [maxQty]);

  async function handleAddToCart() {
    if (!selectedSku) return;
    try {
      await addItem(selectedSku.id, quantity);
      alert('已加入购物车');
    } catch (e) {
      alert(e instanceof Error ? e.message : '加入购物车失败，请先登录');
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-cream px-6 py-10 text-dark">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-4 py-24">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-leaf border-t-transparent" aria-hidden />
          <p className="text-sm text-dark/55">加载商品信息…</p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-cream px-6 py-10 text-dark">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error || '商品不存在'}</p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
        >
          ← 返回商品列表
        </Link>
      </main>
    );
  }

  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];
  const categoryHref = `/products?category=${encodeURIComponent(product.category)}`;

  return (
    <main className="min-h-screen bg-cream px-4 py-8 text-dark sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-dark/55">
          <Link href="/" className="hover:text-leaf">
            首页
          </Link>
          <span className="text-dark/30">/</span>
          <Link href="/products" className="hover:text-leaf">
            商品
          </Link>
          <span className="text-dark/30">/</span>
          <Link href={categoryHref} className="hover:text-leaf">
            {product.category}
          </Link>
          <span className="text-dark/30">/</span>
          <span className="line-clamp-1 font-medium text-dark/80">{product.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-dark/10 bg-white shadow-sm">
              <img
                src={mainImage || fallbackCoverForCategory(product.category)}
                alt={product.name}
                className="aspect-square w-full object-cover"
                onError={(e) => onProductCoverError(e, product.category)}
              />
            </div>
            {gallery.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      i === imgIdx ? 'border-leaf ring-2 ring-leaf/30' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => onProductCoverError(e, product.category)}
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-dark/10 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-leaf bg-white px-5 py-2.5 text-sm font-semibold text-leaf shadow-md shadow-leaf/15 transition hover:bg-leaf hover:text-white"
                >
                  ← 返回商品列表
                </Link>
                <span className="rounded-full bg-leaf/10 px-3 py-1 text-xs font-medium text-leaf">{product.category}</span>
              </div>

              <h1 className="font-display text-3xl font-bold leading-tight md:text-4xl">{product.name}</h1>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <StarRating value={ratingNum} />
                <span className="text-sm text-dark/50">已售 {product.sales_count ?? 0}</span>
              </div>

              {tags.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span key={t} className="rounded-full bg-cream px-3 py-1 text-xs text-dark/70">
                      {t}
                    </span>
                  ))}
                </div>
              ) : null}

              <p className="mt-4 text-sm leading-7 text-dark/70">{product.description || '暂无简介'}</p>

              <div className="mt-6 rounded-2xl border border-leaf/20 bg-gradient-to-br from-leaf/5 to-transparent p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-leaf/90">服务说明</p>
                <ul className="mt-2 grid gap-2 text-sm text-dark/75 sm:grid-cols-2">
                  <li className="flex gap-2">
                    <span>🚚</span>
                    <span>快递发货，核心区域时效稳定</span>
                  </li>
                  <li className="flex gap-2">
                    <span>🛡️</span>
                    <span>坏果包赔，签收后及时反馈</span>
                  </li>
                  <li className="flex gap-2">
                    <span>✅</span>
                    <span>实物拍摄，请以到手为准</span>
                  </li>
                  <li className="flex gap-2">
                    <span>💬</span>
                    <span>客服在线，订单问题随时问</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6">
                <p className="mb-2 text-sm font-medium text-dark/70">选择规格</p>
                <div className="flex flex-wrap gap-2">
                  {product.skus
                    .filter((sku) => sku.is_active)
                    .map((sku) => (
                      <button
                        key={sku.id}
                        type="button"
                        onClick={() => {
                          setSelectedSku(sku);
                          setQuantity(1);
                        }}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          selectedSku?.id === sku.id
                            ? 'border-leaf bg-leaf text-white shadow-md shadow-leaf/20'
                            : 'border-dark/15 bg-white hover:border-leaf/50'
                        }`}
                      >
                        {sku.name}
                      </button>
                    ))}
                </div>
              </div>

              <SpecsTable specs={selectedSku?.specs as Record<string, unknown> | undefined} />

              <div className="mt-8 rounded-2xl bg-cream p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-dark/55">到手价</p>
                    <p className="mt-1 text-4xl font-bold text-leaf">¥{displayPrice}</p>
                    <p className="mt-1 text-sm text-dark/40">
                      <span className="line-through">¥{listPrice}</span>
                      <span className="ml-2 text-dark/50">零售价</span>
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-dark/50">库存</p>
                    <p className="mt-0.5 font-semibold text-dark">
                      {selectedSku && selectedSku.stock > 0 ? (
                        <>
                          {selectedSku.stock}
                          <span className="font-normal text-dark/50"> 件可售</span>
                        </>
                      ) : (
                        <span className="text-red-600">暂时缺货</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-2 text-sm font-medium text-dark/70">数量</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-dark/15 text-lg transition hover:border-leaf hover:text-leaf"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={quantity}
                    onChange={(e) => {
                      const n = parseInt(e.target.value, 10);
                      if (Number.isNaN(n)) return;
                      setQuantity(Math.min(maxQty, Math.max(1, n)));
                    }}
                    className="w-16 rounded-xl border border-dark/15 px-2 py-2 text-center text-sm font-medium"
                  />
                  <button
                    type="button"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-dark/15 text-lg transition hover:border-leaf hover:text-leaf"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!selectedSku || !selectedSku.stock}
                  className="rounded-full bg-leaf px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-leaf/25 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  加入购物车
                </button>
                <Link
                  href="/cart"
                  className="rounded-full border-2 border-dark/15 bg-white px-6 py-3 text-sm font-semibold transition hover:border-leaf hover:text-leaf"
                >
                  去购物车
                </Link>
                <Link
                  href="/cart"
                  className="rounded-full border border-leaf/50 bg-leaf/10 px-6 py-3 text-sm font-semibold text-leaf transition hover:bg-leaf/20"
                >
                  选完去结算
                </Link>
              </div>
            </div>
          </div>
        </div>

        <ProductGraphicSection
          product={product}
          gallery={gallery}
          selectedSkuName={selectedSku?.name}
        />

        <section className="mt-10 rounded-3xl border border-dark/10 bg-white p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold text-dark">用了还想看</h2>
          <p className="mt-1 text-sm text-dark/55">按商品类别为你推荐相关科普文章，边吃边学更安心。</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {relatedArticles.map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.id}`}
                className="overflow-hidden rounded-2xl border border-dark/10 bg-cream/40 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <img
                  src={article.cover_image || 'https://picsum.photos/420/260?random=51'}
                  alt={article.title}
                  className="h-36 w-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://picsum.photos/420/260?random=511';
                  }}
                />
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-semibold text-dark">{article.title}</p>
                  <p className="mt-1 text-xs text-dark/50">{article.category} · 阅读 {article.views_count}</p>
                </div>
              </Link>
            ))}
            {relatedArticles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-dark/15 bg-cream/60 p-4 text-sm text-dark/50">
                暂无推荐文章
              </div>
            ) : null}
          </div>
        </section>

        <div className="mt-12">
          <EntityCommentThread scope="product" entityId={String(product.id)} />
        </div>
      </div>
    </main>
  );
}
