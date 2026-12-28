import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  Index,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { GalleryFolderItem } from './gallery-folder-item.entity';

@Entity('gallery_folders')
export class GalleryFolder extends BaseEntity {
  @Index()
  @Column()
  user_id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => GalleryFolderItem, (item) => item.folder)
  items: GalleryFolderItem[];
}
