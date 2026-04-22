import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { CartItem } from './cart.entity';
import { RealtimeGateway } from '../realtime/realtime.gateway';

type BundleManifest = { lines: { sku_id: number; quantity: number }[] };

function sortManifestLines(lines: { sku_id: number; quantity: number }[]) {
  return [...lines].sort((a, b) => a.sku_id - b.sku_id);
}

function manifestMatchesCurrent(manifest: BundleManifest | null, items: CartItem[]): boolean {
  if (!manifest?.lines?.length) return false;
  const exp = sortManifestLines(manifest.lines.map((l) => ({
    sku_id: Number(l.sku_id),
    quantity: Number(l.quantity),
  })));
  const cur = sortManifestLines(
    items.map((i) => ({
      sku_id: Number(i.sku_id),
      quantity: Number(i.quantity),
    })),
  );
  if (cur.length !== exp.length) return false;
  return cur.every((c, idx) => c.sku_id === exp[idx].sku_id && c.quantity === exp[idx].quantity);
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartRepo: Repository<CartItem>,
    private realtime: RealtimeGateway,
  ) {}

  async findAll(userId: number) {
    return this.cartRepo.find({
      where: { user_id: userId },
      relations: ['sku', 'sku.product'],
      order: { created_at: 'DESC' },
    });
  }

  /**
   * 组合内 SKU/数量与快照一致 → 活动价 sale；否则 → 原价 list。
   */
  private async reevaluateBundleGroup(userId: number, groupId: string) {
    const items = await this.cartRepo.find({
      where: { user_id: userId, bundle_group_id: groupId },
    });
    if (!items.length) return;

    const manifest = items[0].bundle_manifest as BundleManifest | null;
    if (!manifest?.lines?.length) return;

    const match = manifestMatchesCurrent(manifest, items);
    const nextMode = match ? 'sale' : 'list';

    for (const it of items) {
      if (it.price_mode !== nextMode) {
        it.price_mode = nextMode;
        await this.cartRepo.save(it);
      }
    }
  }

  async add(userId: number, dto: any) {
    const skuId = Number(dto.sku_id);
    const qty = Math.max(1, Math.floor(Number(dto.quantity) || 1));

    const exist = await this.cartRepo.findOne({
      where: { user_id: userId, sku_id: skuId },
    });

    if (exist) {
      exist.quantity += qty;
      const saved = await this.cartRepo.save(exist);
      if (saved.bundle_group_id) {
        await this.reevaluateBundleGroup(userId, saved.bundle_group_id);
      }
      this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
      return saved;
    }

    const item = this.cartRepo.create({
      user_id: userId,
      sku_id: skuId,
      quantity: qty,
      price_mode: 'sale',
      bundle_group_id: null,
      bundle_title: null,
      bundle_manifest: null,
    });
    const saved = await this.cartRepo.save(item);
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
    return saved;
  }

  /**
   * 热销组合：先移除同 SKU 行，再写入快照；初始为组合活动价（sale），与快照一致则保持 sale。
   */
  async addBundle(
    userId: number,
    dto: { bundle_title?: string; lines: { sku_id: number; quantity: number }[] },
  ) {
    const lines = Array.isArray(dto?.lines) ? dto.lines : [];
    if (!lines.length) {
      throw new BadRequestException('组合商品不能为空');
    }

    const title = String(dto.bundle_title ?? '热销组合').trim().slice(0, 200) || '热销组合';
    const groupId = randomUUID();
    const normalized = lines
      .map((l) => ({
        sku_id: Number(l.sku_id),
        quantity: Math.max(1, Math.floor(Number(l.quantity) || 1)),
      }))
      .filter((l) => !Number.isNaN(l.sku_id));

    if (!normalized.length) {
      throw new BadRequestException('无效的商品规格');
    }

    const skuIds = normalized.map((l) => l.sku_id);
    const manifest: BundleManifest = {
      lines: sortManifestLines(
        normalized.map((l) => ({ sku_id: l.sku_id, quantity: l.quantity })),
      ),
    };

    await this.cartRepo.manager.transaction(async (em) => {
      const repo = em.getRepository(CartItem);
      await repo.delete({ user_id: userId, sku_id: In(skuIds) });
      for (const line of normalized) {
        await repo.save(
          repo.create({
            user_id: userId,
            sku_id: line.sku_id,
            quantity: line.quantity,
            price_mode: 'sale',
            bundle_group_id: groupId,
            bundle_title: title,
            bundle_manifest: manifest,
          }),
        );
      }
    });

    const list = await this.findAll(userId);
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
    return list;
  }

  async updateQuantity(userId: number, cartId: number, quantity: number) {
    const item = await this.cartRepo.findOne({ where: { id: cartId, user_id: userId } });
    if (!item) return null;
    item.quantity = quantity;
    const saved = await this.cartRepo.save(item);
    if (saved.bundle_group_id) {
      await this.reevaluateBundleGroup(userId, saved.bundle_group_id);
    }
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
    return saved;
  }

  async remove(userId: number, cartId: number) {
    const item = await this.cartRepo.findOne({ where: { id: cartId, user_id: userId } });
    if (!item) return null;
    const groupId = item.bundle_group_id;
    await this.cartRepo.remove(item);
    if (groupId) {
      await this.reevaluateBundleGroup(userId, groupId);
    }
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
    return item;
  }

  async clear(userId: number) {
    await this.cartRepo.delete({ user_id: userId });
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
  }

  async removeByIds(userId: number, cartIds: number[]) {
    if (!cartIds.length) return;
    const rows = await this.cartRepo.find({
      where: { user_id: userId, id: In(cartIds) },
    });
    const groupIds = new Set(
      rows.map((r) => r.bundle_group_id).filter((g): g is string => !!g),
    );
    await this.cartRepo.delete({ user_id: userId, id: In(cartIds) });
    for (const gid of groupIds) {
      await this.reevaluateBundleGroup(userId, gid);
    }
    this.realtime.emitToUser(userId, { type: 'cart.updated', ts: Date.now() });
  }
}
