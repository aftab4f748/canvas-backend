import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { PaidGallery } from './paid-gallery.entity';
import { Artwork } from '../../artworks/entities/artwork.entity';

@Entity('paid_gallery_items')
@Unique(['gallery_id', 'artwork_id'])
export class PaidGalleryItem extends BaseEntity {
  @Column()
  gallery_id: string;

  @ManyToOne(() => PaidGallery, (gallery) => gallery.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'gallery_id' })
  gallery: PaidGallery;

  @Column()
  artwork_id: string;

  @ManyToOne(() => Artwork, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'artwork_id' })
  artwork: Artwork;
}
