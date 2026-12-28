import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GalleryService } from './gallery.service';
import { GalleryController } from './gallery.controller';
import { GalleryFolder } from './entities/gallery-folder.entity';
import { GalleryFolderItem } from './entities/gallery-folder-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GalleryFolder, GalleryFolderItem])],
  controllers: [GalleryController],
  providers: [GalleryService],
})
export class GalleryModule {}
