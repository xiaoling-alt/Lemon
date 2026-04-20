import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { ProductSku } from './product-sku.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 50 })
  category: string;

  @Column({ name: 'cover_image', length: 500, nullable: true })
  cover_image: string;

  @Column({ type: 'varchar', array: true, default: '{}' })
  images: string[];

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  detail: string;

  @Column({ type: 'varchar', array: true, default: '{}' })
  tags: string[];

  @Column({ name: 'sales_count', default: 0 })
  sales_count: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 5.0 })
  rating: number;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @OneToMany(() => ProductSku, (sku) => sku.product)
  skus: ProductSku[];
}
