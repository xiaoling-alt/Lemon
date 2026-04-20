import type { CartItemPayload } from '@/lib/api';
import { addCartBundle, fetchProducts } from '@/lib/api';
import type { HotBundle, HotBundleLine } from '@/lib/hot-bundles';

export type BundleCartSection = {
  instanceId: string;
  title: string;
  items: CartItemPayload[];
};

/** 按服务端返回的 bundle_group_id 分组（持久化在数据库） */
export function partitionCartItemsByBundle(items: CartItemPayload[]): {
  bundleSections: BundleCartSection[];
  rest: CartItemPayload[];
} {
  const byGroup = new Map<string, { title: string; items: CartItemPayload[] }>();
  const rest: CartItemPayload[] = [];

  for (const item of items) {
    const gid = item.bundle_group_id?.trim();
    if (gid) {
      const cur = byGroup.get(gid);
      if (cur) {
        cur.items.push(item);
      } else {
        byGroup.set(gid, {
          title: item.bundle_title?.trim() || '热销组合',
          items: [item],
        });
      }
    } else {
      rest.push(item);
    }
  }

  const bundleSections = Array.from(byGroup.entries()).map(([instanceId, v]) => ({
    instanceId,
    title: v.title,
    items: v.items,
  }));

  return { bundleSections, rest };
}

export function isCartLineListPrice(item: CartItemPayload): boolean {
  return item.price_mode === 'list';
}

export function getCartLineUnitPrice(item: CartItemPayload): number {
  const n = isCartLineListPrice(item)
    ? Number(item.sku.price)
    : Number(item.sku.sale_price);
  return Number.isFinite(n) ? n : 0;
}

export async function resolveBundleLines(
  lines: HotBundleLine[],
): Promise<{ skuId: number; quantity: number }[]> {
  const res = await fetchProducts(undefined, { page: 1, pageSize: 200 });
  const byName = new Map(res.list.map((p) => [p.name, p]));
  const out: { skuId: number; quantity: number }[] = [];
  for (const line of lines) {
    const p = byName.get(line.productName);
    if (!p) {
      throw new Error(`未找到商品「${line.productName}」，请确认已初始化种子数据`);
    }
    const sku = line.skuName
      ? p.skus.find((s) => s.name === line.skuName && s.is_active)
      : p.skus.find((s) => s.is_active);
    if (!sku) {
      throw new Error(`「${line.productName}」暂无可用规格`);
    }
    out.push({ skuId: sku.id, quantity: Math.max(1, line.quantity) });
  }
  return out;
}

/**
 * 热销组合一键加购：服务端写入快照与分组；初始为组合活动价，购物车中改动后切换原价。
 */
export async function addBundleToCart(bundle: HotBundle): Promise<void> {
  const resolved = await resolveBundleLines(bundle.lines);
  await addCartBundle({
    bundle_title: bundle.name,
    lines: resolved.map((r) => ({ sku_id: r.skuId, quantity: r.quantity })),
  });
}
