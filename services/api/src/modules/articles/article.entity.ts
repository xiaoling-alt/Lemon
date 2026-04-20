import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('articles')
export class Article {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ length: 50 })
  category: string;

  @Column({ name: 'cover_image', length: 500, nullable: true })
  cover_image: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ length: 50, default: '柠檬星球' })
  author: string;

  @Column({ type: 'varchar', array: true, default: '{}' })
  tags: string[];

  @Column({ name: 'likes_count', default: 0 })
  likes_count: number;

  @Column({ name: 'views_count', default: 0 })
  views_count: number;

  @Column({ name: 'is_published', default: true })
  is_published: boolean;

  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  published_at: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;
}
