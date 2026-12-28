import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { DEVICE_TYPE } from '../../common/constants/enum';

@Index('idx_token_user_logout', ['user_id', 'logout_at'])
@Entity('tokens')
export class Token extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Exclude()
  @Column({ type: 'text', nullable: true })
  hashed_refresh_token: string;

  @Column({ type: 'character varying', nullable: true })
  device_id: string;

  @Column({ type: 'character varying', nullable: true })
  device_name: string;

  @Column({ type: 'enum', enum: DEVICE_TYPE, nullable: true })
  device_type: DEVICE_TYPE;

  @Column({ type: 'timestamp with time zone', nullable: true })
  login_at: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  logout_at: Date;
}
