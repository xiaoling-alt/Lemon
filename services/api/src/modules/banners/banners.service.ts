import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Banner } from './banner.entity';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(Banner)
    private bannerRepo: Repository<Banner>,
  ) {}

  async findAll(position?: string, includeInactive = false) {
    const now = new Date();
    const qb = this.bannerRepo.createQueryBuilder('b');

    if (!includeInactive) {
      qb.where('b.is_active = :active', { active: true })
        .andWhere('(b.start_at IS NULL OR b.start_at <= :now)', { now })
        .andWhere('(b.end_at IS NULL OR b.end_at >= :now)', { now });
    }

    if (position) {
      qb.andWhere('b.position = :position', { position });
    }

    qb.orderBy('b.sort_order', 'ASC').addOrderBy('b.id', 'ASC');
    return qb.getMany();
  }

  async create(dto: any) {
    const entity = this.bannerRepo.create({
      title: dto.title,
      image_url: dto.image_url,
      link_url: dto.link_url ?? '',
      position: dto.position ?? 'home_top',
      sort_order: dto.sort_order ?? 0,
      is_active: dto.is_active ?? true,
      start_at: dto.start_at ? new Date(dto.start_at) : null,
      end_at: dto.end_at ? new Date(dto.end_at) : null,
    } as Banner);
    return this.bannerRepo.save(entity);
  }

  async update(id: number, dto: any) {
    const banner = await this.bannerRepo.findOne({ where: { id } });
    if (!banner) throw new NotFoundException('Banner 不存在');

    Object.assign(banner, {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.image_url !== undefined ? { image_url: dto.image_url } : {}),
      ...(dto.link_url !== undefined ? { link_url: dto.link_url } : {}),
      ...(dto.position !== undefined ? { position: dto.position } : {}),
      ...(dto.sort_order !== undefined ? { sort_order: dto.sort_order } : {}),
      ...(dto.is_active !== undefined ? { is_active: dto.is_active } : {}),
      ...(dto.start_at !== undefined ? { start_at: dto.start_at ? new Date(dto.start_at) : null } : {}),
      ...(dto.end_at !== undefined ? { end_at: dto.end_at ? new Date(dto.end_at) : null } : {}),
    });

    return this.bannerRepo.save(banner);
  }

  async remove(id: number) {
    const banner = await this.bannerRepo.findOne({ where: { id } });
    if (!banner) throw new NotFoundException('Banner 不存在');
    await this.bannerRepo.remove(banner);
    return { success: true };
  }
}
