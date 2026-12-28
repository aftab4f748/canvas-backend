import { Entity, Column, ManyToOne, Unique, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('follows')
@Unique(['follower_id', 'following_id'])
export class Follow extends BaseEntity {
  @Index()
  @Column()
  follower_id: string;

  @Index()
  @Column()
  following_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'follower_id' })
  follower: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'following_id' })
  following: User;
}
