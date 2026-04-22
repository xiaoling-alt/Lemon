import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export type CommentScope = 'product' | 'article' | 'service';

@Entity('comments')
export class Comment {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 20 })
  scope: CommentScope;

  @Column({ name: 'entity_id', length: 100 })
  entity_id: string;

  @Column({ name: 'user_id' })
  user_id: number;

  @Column({ name: 'parent_id', nullable: true })
  parent_id: number | null;

  @Column({ type: 'text' })
  text: string;

  @Column({ name: 'like_count', default: 0 })
  like_count: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}

