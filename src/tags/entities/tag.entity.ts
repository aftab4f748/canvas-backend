import { Entity, Column, ManyToMany, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Artwork } from '../../artworks/entities/artwork.entity';

@Entity('tags')
export class Tag extends BaseEntity {
  @Index({ unique: true })
  @Column({ unique: true })
  name: string;

  @ManyToMany(() => Artwork, (artwork) => artwork.tags)
  artworks: Artwork[];
}
