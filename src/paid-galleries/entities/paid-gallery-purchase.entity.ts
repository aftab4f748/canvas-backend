import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { PaidGallery } from './paid-gallery.entity';
import { User } from '../../users/entities/user.entity';

@Entity('paid_gallery_purchases')
@Unique(['user_id', 'gallery_id'])
export class PaidGalleryPurchase extends BaseEntity {
  @Column()
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  gallery_id: string;

  @ManyToOne(() => PaidGallery, (gallery) => gallery.purchases, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'gallery_id' })
  gallery: PaidGallery;
}
