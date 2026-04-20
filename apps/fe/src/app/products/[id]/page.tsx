import type { Metadata } from 'next';
import type { ProductPayload } from '@/lib/api';
import { serverFetchJson } from '@/lib/server-api';
import ProductDetailClient from './product-detail-client';

type Props = { params: { id: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const p = await serverFetchJson<ProductPayload>(`/products/${params.id}`);
    return {
      title: `${p.name} | 柠檬星球`,
      description: (p.description || p.detail || '').slice(0, 160) || '柠檬星球商品详情',
    };
  } catch {
    return { title: '商品详情 | 柠檬星球' };
  }
}

export default async function ProductDetailPage({ params }: Props) {
  let initialProduct: ProductPayload | null = null;
  try {
    initialProduct = await serverFetchJson<ProductPayload>(`/products/${params.id}`);
  } catch {
    initialProduct = null;
  }
  return <ProductDetailClient productId={params.id} initialProduct={initialProduct} />;
}
