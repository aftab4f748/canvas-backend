import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { PaidGalleryItem } from './paid-gallery-item.entity';
import { PaidGalleryPurchase } from './paid-gallery-purchase.entity';

@Entity('paid_galleries')
export class PaidGallery extends BaseEntity {
  @Index()
  @Column()
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  title: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @OneToMany(() => PaidGalleryItem, (item) => item.gallery)
  items: PaidGalleryItem[];

  @OneToMany(() => PaidGalleryPurchase, (purchase) => purchase.gallery)
  purchases: PaidGalleryPurchase[];
}
