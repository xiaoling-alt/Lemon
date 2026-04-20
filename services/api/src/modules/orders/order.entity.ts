import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn, OneToMany,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Address } from '../addresses/address.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'order_no', length: 32, unique: true })
  order_no: string;

  @Column({ name: 'user_id' })
  user_id: number;

  @Column({ name: 'address_id', nullable: true })
  address_id: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 })
  total_amount: number;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount_amount: number;

  @Column({ name: 'pay_amount', type: 'decimal', precision: 10, scale: 2 })
  pay_amount: number;

  @Column({ default: 1 })
  status: number;

  @Column({ name: 'payment_method', length: 20, nullable: true })
  payment_method: string;

  @Column({ name: 'payment_time', type: 'timestamptz', nullable: true })
  payment_time: Date;

  @Column({ name: 'pay_transaction_id', length: 100, nullable: true })
  pay_transaction_id: string;

  @Column({ name: 'logistics_no', length: 50, nullable: true })
  logistics_no: string;

  @Column({ name: 'logistics_company', length: 50, nullable: true })
  logistics_company: string;

  @Column({ length: 500, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Address)
  @JoinColumn({ name: 'address_id' })
  address: Address;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];
}
