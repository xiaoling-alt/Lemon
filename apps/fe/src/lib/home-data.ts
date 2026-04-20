import type { ArticlePayload, CategoryPayload, ProductPayload } from '@/lib/api';
import { productListCoverSrc } from '@/lib/product-cover-fallback';

export type HomeHotProduct = {
  id: number;
  name: string;
  tag: string;
  price: string;
  orig: string;
  img: string;
  weight: string;
  category: string;
};

export type HomeArticleCard = {
  id: number;
  title: string;
  category: string;
  desc: string;
  img: string;
  views: string;
};

export type HomeCategoryCard = {
  emoji: string;
  name: string;
  desc: string;
};

export const defaultHomeCategories: HomeCategoryCard[] = [
  { emoji: '🍋', name: '新鲜柠檬', desc: '产地直发' },
  { emoji: '🧃', name: '柠檬饮品', desc: '健康鲜榨' },
  { emoji: '🍬', name: '柠檬零食', desc: '休闲美味' },
  { emoji: '🧴', name: '柠檬护肤', desc: '天然美白' },
];

export const fallbackHotProducts: HomeHotProduct[] = [
  { id: 0, name: '四川安岳黄柠檬', tag: '热销', price: '12.8', orig: '15.8', img: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=400&q=80', weight: '3斤装', category: '鲜果' },
  { id: 0, name: '云南青柠檬', tag: '酸爽', price: '15.8', orig: '18.8', img: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80', weight: '3斤装', category: '鲜果' },
  { id: 0, name: '柠檬蜂蜜饮品', tag: '新品', price: '24.9', orig: '29.9', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80', weight: '10包/盒', category: '饮品' },
  { id: 0, name: '柠檬红茶包', tag: '精选', price: '19.9', orig: '25.0', img: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400&q=80', weight: '10包/盒', category: '饮品' },
];

export const defaultArticles: HomeArticleCard[] = [
  { id: 1, title: '柠檬的种类有哪些？', category: '百科', desc: '黄柠檬、青柠檬、佛手柑等常见品种，一次性看明白。', img: 'https://images.unsplash.com/photo-1560706889-9780f15d6a1c?w=600&q=80', views: '2.3k' },
  { id: 2, title: '柠檬蜂蜜水的正确做法', category: '食谱', desc: '3 步做出酸甜平衡的柠檬饮品，口感更清爽。', img: 'https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=600&q=80', views: '1.8k' },
  { id: 3, title: '柠檬的种植技术与管理', category: '种植', desc: '从土壤到采摘，快速掌握家庭和果园种植关键。', img: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=600&q=80', views: '956' },
];

export function mapApiProductToHotCard(p: ProductPayload): HomeHotProduct {
  const sku = p.skus?.find((s) => s.is_active);
  const sale = sku ? Number(sku.sale_price) : 0;
  const list = sku ? Number(sku.price) : sale;
  const origStr = list > sale ? list.toFixed(2) : (sale * 1.08).toFixed(2);
  const tag = p.sales_count >= 50 ? '热销' : p.category || '精选';
  return {
    id: p.id,
    name: p.name,
    tag,
    price: sale.toFixed(2),
    orig: origStr,
    img: productListCoverSrc(p.cover_image, p.category),
    weight: sku?.name || '多规格可选',
    category: p.category,
  };
}

export function mapCategoriesToHome(list: CategoryPayload[]): HomeCategoryCard[] {
  return list.slice(0, 8).map((item) => ({
    emoji: item.icon || '🍋',
    name: item.name,
    desc: item.slug,
  }));
}

export function mapArticlesToHome(list: ArticlePayload[]): HomeArticleCard[] {
  return list.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    desc: item.content.slice(0, 56),
    img: item.cover_image || 'https://picsum.photos/600/360?random=12',
    views: String(item.views_count ?? 0),
  }));
}
