import { Entity, Column, ManyToOne, Unique, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Collection } from './collection.entity';
import { Artwork } from '../../artworks/entities/artwork.entity';

@Entity('collection_items')
@Unique(['collection_id', 'artwork_id'])
export class CollectionItem extends BaseEntity {
  @Column()
  collection_id: string;

  @Column()
  artwork_id: string;

  @ManyToOne(() => Collection, (c) => c.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'collection_id' })
  collection: Collection;

  @ManyToOne(() => Artwork, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'artwork_id' })
  artwork: Artwork;
}
