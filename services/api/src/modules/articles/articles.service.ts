import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from './article.entity';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private articleRepo: Repository<Article>,
  ) {}

  async findAll(
    category?: string,
    page = 1,
    pageSize = 10,
    includeUnpublished = false,
    sort: 'latest' | 'hot' = 'latest',
  ) {
    const qb = this.articleRepo.createQueryBuilder('a');
    if (!includeUnpublished) {
      qb.where('a.is_published = :published', { published: true });
    }

    if (category) {
      qb.andWhere('a.category = :category', { category });
    }

    if (sort === 'hot') {
      qb.orderBy('a.views_count', 'DESC').addOrderBy('a.published_at', 'DESC');
    } else {
      qb.orderBy('a.published_at', 'DESC');
    }

    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();

    return { list, total, page, pageSize };
  }

  async findOne(id: number, includeUnpublished = false) {
    const article = await this.articleRepo.findOne({
      where: includeUnpublished ? { id } : { id, is_published: true },
    });
    if (!article) {
      throw new NotFoundException('文章不存在');
    }
    return article;
  }

  async increaseViews(id: number) {
    const article = await this.findOne(id);
    article.views_count += 1;
    return this.articleRepo.save(article);
  }

  async create(dto: any) {
    const entity = this.articleRepo.create({
      title: dto.title,
      category: dto.category ?? '',
      content: dto.content ?? '',
      cover_image: dto.cover_image ?? '',
      author: dto.author ?? '运营',
      tags: Array.isArray(dto.tags) ? dto.tags : [],
      is_published: dto.is_published ?? true,
      published_at: dto.is_published === false ? null : (dto.published_at ? new Date(dto.published_at) : new Date()),
    } as Article);
    return this.articleRepo.save(entity);
  }

  async update(id: number, dto: any) {
    const article = await this.findOne(id, true);
    Object.assign(article, {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.content !== undefined ? { content: dto.content } : {}),
      ...(dto.cover_image !== undefined ? { cover_image: dto.cover_image } : {}),
      ...(dto.author !== undefined ? { author: dto.author } : {}),
      ...(dto.tags !== undefined ? { tags: Array.isArray(dto.tags) ? dto.tags : [] } : {}),
      ...(dto.is_published !== undefined ? { is_published: dto.is_published } : {}),
      ...(dto.published_at !== undefined ? { published_at: dto.published_at ? new Date(dto.published_at) : null } : {}),
    });
    return this.articleRepo.save(article);
  }

  async remove(id: number) {
    const article = await this.findOne(id, true);
    await this.articleRepo.remove(article);
    return { success: true };
  }
}
