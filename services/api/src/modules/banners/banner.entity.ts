import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('banners')
export class Banner {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 100 })
  title: string;

  @Column({ name: 'image_url', length: 500 })
  image_url: string;

  @Column({ name: 'link_url', length: 500, default: '' })
  link_url: string;

  @Column({ length: 50, default: 'home_top' })
  position: string;

  @Column({ name: 'sort_order', default: 0 })
  sort_order: number;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'start_at', type: 'timestamptz', nullable: true })
  start_at: Date;

  @Column({ name: 'end_at', type: 'timestamptz', nullable: true })
  end_at: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;
}
