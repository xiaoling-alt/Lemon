import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
  ) {}

  async findAll(type?: string, includeInactive = false) {
    const qb = this.categoryRepo.createQueryBuilder('c');
    if (!includeInactive) {
      qb.where('c.is_active = :active', { active: true });
    }

    if (type) {
      qb.andWhere('c.type = :type', { type });
    }

    qb.orderBy('c.sort_order', 'ASC').addOrderBy('c.id', 'ASC');
    return qb.getMany();
  }

  async create(dto: any) {
    const entity = this.categoryRepo.create({
      name: dto.name,
      slug: dto.slug,
      type: dto.type,
      parent_id: dto.parent_id ?? null,
      icon: dto.icon ?? '',
      sort_order: dto.sort_order ?? 0,
      is_active: dto.is_active ?? true,
    } as Category);
    return this.categoryRepo.save(entity);
  }

  async update(id: number, dto: any) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');

    Object.assign(category, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
      ...(dto.type !== undefined ? { type: dto.type } : {}),
      ...(dto.parent_id !== undefined ? { parent_id: dto.parent_id } : {}),
      ...(dto.icon !== undefined ? { icon: dto.icon } : {}),
      ...(dto.sort_order !== undefined ? { sort_order: dto.sort_order } : {}),
      ...(dto.is_active !== undefined ? { is_active: dto.is_active } : {}),
    });

    return this.categoryRepo.save(category);
  }

  async remove(id: number) {
    const category = await this.categoryRepo.findOne({ where: { id } });
    if (!category) throw new NotFoundException('分类不存在');
    await this.categoryRepo.remove(category);
    return { success: true };
  }
}
