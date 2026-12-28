import { Entity, Column, ManyToOne, Unique, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Artwork } from '../../artworks/entities/artwork.entity';

@Entity('likes')
@Unique(['user_id', 'artwork_id'])
export class Like extends BaseEntity {
  @Index()
  @Column()
  user_id: string;

  @Index()
  @Column()
  artwork_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Artwork, (artwork) => artwork.likes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'artwork_id' })
  artwork: Artwork;
}
