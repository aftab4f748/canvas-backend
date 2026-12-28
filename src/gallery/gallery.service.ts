import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GalleryFolder } from './entities/gallery-folder.entity';
import { GalleryFolderItem } from './entities/gallery-folder-item.entity';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';

@Injectable()
export class GalleryService {
  constructor(
    @InjectRepository(GalleryFolder)
    private foldersRepository: Repository<GalleryFolder>,
    @InjectRepository(GalleryFolderItem)
    private folderItemsRepository: Repository<GalleryFolderItem>,
  ) {}

  async getUserGallery(userId: string) {
    return this.foldersRepository.find({
      where: { user_id: userId },
      relations: ['items', 'items.artwork'],
      order: { created_at: 'DESC' },
    });
  }

  async createFolder(userId: string, dto: CreateFolderDto) {
    const folder = this.foldersRepository.create({ ...dto, user_id: userId });
    return this.foldersRepository.save(folder);
  }

  async updateFolder(userId: string, folderId: string, dto: UpdateFolderDto) {
    const folder = await this.getOwnedFolder(userId, folderId);
    Object.assign(folder, dto);
    return this.foldersRepository.save(folder);
  }

  async deleteFolder(userId: string, folderId: string) {
    const folder = await this.getOwnedFolder(userId, folderId);
    await this.foldersRepository.remove(folder);
    return { deleted: true };
  }

  async addArtwork(userId: string, folderId: string, artworkId: string) {
    await this.getOwnedFolder(userId, folderId);
    const item = this.folderItemsRepository.create({
      folder_id: folderId,
      artwork_id: artworkId,
    });
    return this.folderItemsRepository.save(item);
  }

  async removeArtwork(userId: string, folderId: string, artworkId: string) {
    await this.getOwnedFolder(userId, folderId);
    const item = await this.folderItemsRepository.findOne({
      where: { folder_id: folderId, artwork_id: artworkId },
    });
    if (!item) throw new NotFoundException('Artwork not in folder');
    await this.folderItemsRepository.remove(item);
    return { removed: true };
  }

  private async getOwnedFolder(userId: string, folderId: string) {
    const folder = await this.foldersRepository.findOne({
      where: { id: folderId },
    });
    if (!folder) throw new NotFoundException('Folder not found');
    if (folder.user_id !== userId) throw new ForbiddenException();
    return folder;
  }
}
