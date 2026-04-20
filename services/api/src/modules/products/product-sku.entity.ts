import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('product_skus')
export class ProductSku {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'product_id' })
  product_id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ name: 'sale_price', type: 'decimal', precision: 10, scale: 2 })
  sale_price: number;

  @Column({ type: 'integer', default: 0 })
  stock: number;

  @Column({ type: 'jsonb', default: '{}' })
  specs: Record<string, any>;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @ManyToOne(() => Product, (p) => p.skus)
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
