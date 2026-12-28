import { Entity, Column, ManyToOne, Unique, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { GalleryFolder } from './gallery-folder.entity';
import { Artwork } from '../../artworks/entities/artwork.entity';

@Entity('gallery_folder_items')
@Unique(['folder_id', 'artwork_id'])
export class GalleryFolderItem extends BaseEntity {
  @Column()
  folder_id: string;

  @Column()
  artwork_id: string;

  @ManyToOne(() => GalleryFolder, (folder) => folder.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'folder_id' })
  folder: GalleryFolder;

  @ManyToOne(() => Artwork, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'artwork_id' })
  artwork: Artwork;
}
