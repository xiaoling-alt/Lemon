'use client';

import { useEffect, useState } from 'react';
import { onProductCoverError } from '@/lib/product-cover-fallback';

type RecommendItem = {
  title: string;
  subtitle: string;
  price: string;
  image: string;
  tag: string;
  /** 用于图片加载失败时按分类替换为稳定兜底图 */
  category: string;
};

/** 与种子/API 中已校验可访问的地址一致；共 5 帧 */
const items: RecommendItem[] = [
  {
    title: '柠檬蜂蜜饮品',
    subtitle: '清爽即饮 · 办公室常备',
    price: '¥24.9',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=900&q=85',
    tag: '柠檬饮品',
    category: '饮品',
  },
  {
    title: '柠檬冻干片',
    subtitle: '酸甜便携 · 追剧小零食',
    price: '¥15.9',
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=900&q=85',
    tag: '柠檬零食',
    category: '零食',
  },
  {
    title: '柠檬护肤面膜',
    subtitle: '补水提亮 · 晚间护理',
    price: '¥32.0',
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=900&q=85',
    tag: '柠檬护肤',
    category: '护肤',
  },
  {
    title: '四川安岳黄柠檬',
    subtitle: '产地直发 · 皮薄多汁',
    price: '¥18.8',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=900&q=85',
    tag: '鲜果热销',
    category: '鲜果',
  },
  {
    title: '柠檬红茶包',
    subtitle: '冷泡热泡 · 三角茶包',
    price: '¥19.9',
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=900&q=85',
    tag: '茶饮精选',
    category: '饮品',
  },
];

export default function WeekRecommendCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const current = items[activeIndex];

  return (
    <div className="absolute -bottom-5 left-5 right-5 rounded-2xl border border-lemon/20 bg-white/95 p-3 shadow-lg backdrop-blur">
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={current.image}
          alt={current.title}
          className="h-36 w-full object-cover"
          onError={(e) => onProductCoverError(e, current.category)}
        />
        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-leaf">
          {current.tag}
        </span>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{current.title}</p>
          <p className="mt-0.5 text-xs text-dark/55">{current.subtitle}</p>
        </div>
        <p className="text-base font-bold text-leaf">{current.price}</p>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        {items.map((item, index) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`切换到${item.tag}`}
            className={`h-2 rounded-full transition-all ${
              index === activeIndex ? 'w-6 bg-leaf' : 'w-2 bg-dark/20 hover:bg-dark/35'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
