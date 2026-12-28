import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  Index,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Tag } from '../../tags/entities/tag.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { Like } from '../../likes/entities/like.entity';

@Entity('artworks')
export class Artwork extends BaseEntity {
  @Index()
  @Column()
  user_id: string;

  @ManyToOne(() => User, (user) => user.artworks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column()
  image_url: string;

  @Column({ nullable: true })
  thumbnail_url: string;

  @Column({ default: 0 })
  likes_count: number;

  @Column({ default: 0 })
  comments_count: number;

  @Column({ default: false })
  is_ai_generated: boolean;

  @Column({ default: false })
  is_mature: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  publish_at: Date;

  @ManyToMany(() => Tag, (tag) => tag.artworks, { cascade: true })
  @JoinTable({
    name: 'artwork_tags',
    joinColumn: { name: 'artwork_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: Tag[];

  @OneToMany(() => Comment, (comment) => comment.artwork)
  comments: Comment[];

  @OneToMany(() => Like, (like) => like.artwork)
  likes: Like[];
}
