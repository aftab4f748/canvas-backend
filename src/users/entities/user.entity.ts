import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Artwork } from '../../artworks/entities/artwork.entity';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User extends BaseEntity {
  @Index({ unique: true })
  @Column({ unique: true })
  username: string;

  @Index({ unique: true })
  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  password: string;

  @Column({ nullable: true })
  bio: string;

  @Column({ nullable: true })
  avatar_url: string;

  @Column({ nullable: true })
  cover_url: string;

  @Column({ default: 0 })
  followers_count: number;

  @Column({ default: 0 })
  following_count: number;

  @Column({ default: false })
  show_mature_content: boolean;

  @Column({ default: false })
  is_email_verified: boolean;

  @Exclude()
  @Column({ type: 'text', nullable: true })
  email_verification_token: string | null;

  @Exclude()
  @Column({ type: 'timestamp with time zone', nullable: true })
  email_verification_expires: Date | null;

  @OneToMany(() => Artwork, (artwork) => artwork.user)
  artworks: Artwork[];
}
