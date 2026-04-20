import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from './product.entity';
import { ProductSku } from './product-sku.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(ProductSku)
    private skuRepo: Repository<ProductSku>,
  ) {}

  async findAll(
    category?: string,
    includeInactive = false,
    q?: string,
    page = 1,
    pageSize = 12,
  ) {
    const pageNum = Math.max(1, Number(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, Number(pageSize) || 12));

    const base = this.productRepo.createQueryBuilder('p');

    if (!includeInactive) {
      base.where('p.is_active = :active', { active: true });
      base.andWhere(
        `EXISTS (SELECT 1 FROM product_skus s WHERE s.product_id = p.id AND s.is_active = true)`,
      );
    }

    if (category) {
      base.andWhere('p.category = :category', { category });
    }

    if (q?.trim()) {
      base.andWhere('(p.name ILIKE :kw OR p.description ILIKE :kw)', {
        kw: `%${q.trim()}%`,
      });
    }

    const total = await base.getCount();

    const slice = await base
      .clone()
      .orderBy('p.created_at', 'DESC')
      .skip((pageNum - 1) * pageSizeNum)
      .take(pageSizeNum)
      .getMany();

    if (!slice.length) {
      return { list: [], total, page: pageNum, pageSize: pageSizeNum };
    }

    const ids = slice.map((p) => p.id);
    const withSkus = await this.productRepo.find({
      where: { id: In(ids) },
      relations: ['skus'],
    });

    const orderMap = new Map(ids.map((id, i) => [id, i]));
    withSkus.sort((a, b) => (orderMap.get(a.id)! - orderMap.get(b.id)!));

    if (!includeInactive) {
      for (const p of withSkus) {
        p.skus = (p.skus || []).filter((s) => s.is_active);
      }
    }

    return { list: withSkus, total, page: pageNum, pageSize: pageSizeNum };
  }

  async findHot(limit = 8) {
    const take = Math.min(20, Math.max(1, Number(limit) || 8));
    const products = await this.productRepo.find({
      where: { is_active: true },
      order: { sales_count: 'DESC', created_at: 'DESC' },
      take,
      relations: ['skus'],
    });
    for (const p of products) {
      p.skus = (p.skus || []).filter((s) => s.is_active);
    }
    return products.filter((p) => (p.skus || []).length > 0);
  }

  async findOne(id: number) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['skus'],
    });
    if (!product) throw new NotFoundException('商品不存在');
    return product;
  }

  async findSkuById(skuId: number) {
    return this.skuRepo.findOne({
      where: { id: skuId },
      relations: ['product'],
    });
  }

  async create(dto: any) {
    const product = this.productRepo.create({
      name: dto.name,
      category: dto.category,
      cover_image: dto.cover_image ?? '',
      images: dto.images ?? [],
      description: dto.description ?? '',
      detail: dto.detail ?? '',
      tags: dto.tags ?? [],
      sales_count: dto.sales_count ?? 0,
      rating: dto.rating ?? 5,
      is_active: dto.is_active ?? true,
    } as Product);

    const savedProduct = await this.productRepo.save(product);

    if (Array.isArray(dto.skus) && dto.skus.length) {
      const skus = dto.skus.map((sku: any) =>
        this.skuRepo.create({
          product_id: savedProduct.id,
          name: sku.name,
          price: sku.price,
          sale_price: sku.sale_price,
          stock: sku.stock ?? 0,
          specs: sku.specs ?? {},
          is_active: sku.is_active ?? true,
        } as ProductSku),
      );
      await this.skuRepo.save(skus);
    }

    return this.findOne(savedProduct.id);
  }

  async update(id: number, dto: any) {
    const product = await this.findOne(id);

    Object.assign(product, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.cover_image !== undefined ? { cover_image: dto.cover_image } : {}),
      ...(dto.images !== undefined ? { images: dto.images } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.detail !== undefined ? { detail: dto.detail } : {}),
      ...(dto.tags !== undefined ? { tags: dto.tags } : {}),
      ...(dto.sales_count !== undefined ? { sales_count: dto.sales_count } : {}),
      ...(dto.rating !== undefined ? { rating: dto.rating } : {}),
      ...(dto.is_active !== undefined ? { is_active: dto.is_active } : {}),
    });
    await this.productRepo.save(product);

    if (Array.isArray(dto.skus)) {
      await this.syncSkus(id, dto.skus);
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    product.is_active = false;
    await this.productRepo.save(product);

    await this.skuRepo.update({ product_id: id }, { is_active: false });
    return { success: true };
  }

  private async syncSkus(productId: number, skuDtos: any[]) {
    const existing = await this.skuRepo.find({ where: { product_id: productId } });
    const existingById = new Map(existing.map((item) => [Number(item.id), item]));
    const keepIds: number[] = [];

    for (const dto of skuDtos) {
      if (dto.id && existingById.has(Number(dto.id))) {
        const sku = existingById.get(Number(dto.id))!;
        Object.assign(sku, {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.price !== undefined ? { price: dto.price } : {}),
          ...(dto.sale_price !== undefined ? { sale_price: dto.sale_price } : {}),
          ...(dto.stock !== undefined ? { stock: dto.stock } : {}),
          ...(dto.specs !== undefined ? { specs: dto.specs } : {}),
          ...(dto.is_active !== undefined ? { is_active: dto.is_active } : {}),
        });
        await this.skuRepo.save(sku);
        keepIds.push(Number(sku.id));
      } else {
        const created = this.skuRepo.create({
          product_id: productId,
          name: dto.name,
          price: dto.price,
          sale_price: dto.sale_price,
          stock: dto.stock ?? 0,
          specs: dto.specs ?? {},
          is_active: dto.is_active ?? true,
        } as ProductSku);
        const saved = await this.skuRepo.save(created);
        keepIds.push(Number(saved.id));
      }
    }

    const toDeactivate = existing.filter((sku) => !keepIds.includes(Number(sku.id)));
    if (toDeactivate.length) {
      await this.skuRepo.update(
        { id: In(toDeactivate.map((item) => item.id)) },
        { is_active: false },
      );
    }
  }
}
