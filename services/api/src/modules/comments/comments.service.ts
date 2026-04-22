import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Comment, CommentScope } from './comment.entity';
import { CommentLike } from './comment-like.entity';
import { RealtimeGateway } from '../realtime/realtime.gateway';

type CommentNode = {
  id: number;
  scope: CommentScope;
  entity_id: string;
  user_id: number;
  parent_id: number | null;
  text: string;
  like_count: number;
  author: string;
  created_at: string;
  replies: CommentNode[];
  liked?: boolean;
};

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentRepo: Repository<Comment>,
    @InjectRepository(CommentLike)
    private likeRepo: Repository<CommentLike>,
    private realtime: RealtimeGateway,
  ) {}

  private normalizeScope(value: unknown): CommentScope {
    const scope = String(value || '').trim();
    if (scope === 'product' || scope === 'article' || scope === 'service') {
      return scope;
    }
    throw new BadRequestException('scope 参数错误');
  }

  async findByEntity(scopeRaw: unknown, entityIdRaw: unknown, userId?: number) {
    const scope = this.normalizeScope(scopeRaw);
    const entityId = String(entityIdRaw || '').trim();
    if (!entityId) throw new BadRequestException('entity_id 不能为空');

    const rows = await this.commentRepo.find({
      where: { scope, entity_id: entityId },
      relations: ['user'],
      order: { created_at: 'ASC' },
    });

    const nodes = rows.map<CommentNode>((row) => ({
      id: Number(row.id),
      scope: row.scope,
      entity_id: row.entity_id,
      user_id: Number(row.user_id),
      parent_id: row.parent_id == null ? null : Number(row.parent_id),
      text: row.text,
      like_count: row.like_count ?? 0,
      author: row.user?.nickname || `用户${row.user_id}`,
      created_at: row.created_at.toISOString(),
      replies: [],
    }));

    if (userId && nodes.length > 0) {
      const likes = await this.likeRepo.find({
        where: {
          user_id: userId,
          comment_id: In(nodes.map((n) => n.id)),
        },
      });
      const likeSet = new Set(likes.map((x) => Number(x.comment_id)));
      nodes.forEach((n) => {
        n.liked = likeSet.has(n.id);
      });
    }

    const byId = new Map<number, CommentNode>();
    nodes.forEach((n) => byId.set(n.id, n));
    const roots: CommentNode[] = [];
    nodes.forEach((n) => {
      if (n.parent_id && byId.has(n.parent_id)) {
        byId.get(n.parent_id)!.replies.push(n);
      } else {
        roots.push(n);
      }
    });

    // 顶级评论倒序展示（最新在前），回复保持正序
    roots.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    return roots;
  }

  async create(userId: number, dto: any) {
    const scope = this.normalizeScope(dto?.scope);
    const entityId = String(dto?.entity_id || '').trim();
    const text = String(dto?.text || '').trim();
    const parentIdRaw = dto?.parent_id;
    const parentId = parentIdRaw == null ? null : Number(parentIdRaw);

    if (!entityId) throw new BadRequestException('entity_id 不能为空');
    if (!text) throw new BadRequestException('评论内容不能为空');
    if (text.length > 1000) throw new BadRequestException('评论内容最多 1000 个字符');
    if (parentId != null && !Number.isFinite(parentId)) {
      throw new BadRequestException('parent_id 参数错误');
    }

    if (parentId != null) {
      const parent = await this.commentRepo.findOne({ where: { id: parentId } });
      if (!parent) throw new NotFoundException('父评论不存在');
      if (parent.scope !== scope || parent.entity_id !== entityId) {
        throw new BadRequestException('父评论与当前实体不匹配');
      }
    }

    const row = this.commentRepo.create({
      scope,
      entity_id: entityId,
      user_id: userId,
      parent_id: parentId,
      text,
      like_count: 0,
    });
    const saved = await this.commentRepo.save(row);
    this.realtime.emitAll({
      type: 'comments.updated',
      ts: Date.now(),
      payload: { scope, entity_id: entityId },
    });
    return saved;
  }

  async toggleLike(userId: number, commentId: number) {
    const comment = await this.commentRepo.findOne({ where: { id: commentId } });
    if (!comment) throw new NotFoundException('评论不存在');

    const exists = await this.likeRepo.findOne({
      where: { user_id: userId, comment_id: commentId },
    });
    let liked = false;
    if (exists) {
      await this.likeRepo.remove(exists);
      comment.like_count = Math.max(0, (comment.like_count ?? 0) - 1);
      liked = false;
    } else {
      await this.likeRepo.save(
        this.likeRepo.create({
          user_id: userId,
          comment_id: commentId,
        }),
      );
      comment.like_count = (comment.like_count ?? 0) + 1;
      liked = true;
    }
    const saved = await this.commentRepo.save(comment);
    this.realtime.emitAll({
      type: 'comments.updated',
      ts: Date.now(),
      payload: { scope: saved.scope, entity_id: saved.entity_id },
    });
    return { liked, like_count: saved.like_count };
  }
}

