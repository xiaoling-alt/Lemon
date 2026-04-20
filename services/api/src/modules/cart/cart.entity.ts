import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { ProductSku } from '../products/product-sku.entity';

@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'user_id' })
  user_id: number;

  @Column({ name: 'sku_id' })
  sku_id: number;

  @Column({ type: 'integer', default: 1 })
  quantity: number;

  /** sale=活动价 sale_price；list=原价 price。组合行：未改快照为 sale，改数量/删行后为 list */
  @Column({ name: 'price_mode', length: 20, default: 'sale' })
  price_mode: string;

  @Column({ name: 'bundle_group_id', length: 64, nullable: true })
  bundle_group_id: string | null;

  @Column({ name: 'bundle_title', length: 200, nullable: true })
  bundle_title: string | null;

  /** 加购快照，用于与当前行对比是否仍算「组合价」 */
  @Column({ name: 'bundle_manifest', type: 'jsonb', nullable: true })
  bundle_manifest: { lines: { sku_id: number; quantity: number }[] } | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => ProductSku)
  @JoinColumn({ name: 'sku_id' })
  sku: ProductSku;
}
