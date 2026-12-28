import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Collection } from './entities/collection.entity';
import { CollectionItem } from './entities/collection-item.entity';
import { CreateCollectionDto } from './dto/create-collection.dto';

@Injectable()
export class CollectionsService {
  constructor(
    @InjectRepository(Collection)
    private collectionsRepository: Repository<Collection>,
    @InjectRepository(CollectionItem)
    private itemsRepository: Repository<CollectionItem>,
  ) {}

  async getUserCollections(userId: string, requesterId?: string) {
    const where: any = { user_id: userId };
    if (requesterId !== userId) {
      where.is_private = false;
    }

    return this.collectionsRepository.find({
      where,
      relations: ['items', 'items.artwork'],
      order: { created_at: 'DESC' },
    });
  }

  async create(userId: string, dto: CreateCollectionDto) {
    const collection = this.collectionsRepository.create({
      ...dto,
      user_id: userId,
    });
    return this.collectionsRepository.save(collection);
  }

  async addArtwork(userId: string, collectionId: string, artworkId: string) {
    const collection = await this.getOwnedCollection(userId, collectionId);
    const item = this.itemsRepository.create({
      collection_id: collection.id,
      artwork_id: artworkId,
    });
    return this.itemsRepository.save(item);
  }

  async removeArtwork(userId: string, collectionId: string, artworkId: string) {
    await this.getOwnedCollection(userId, collectionId);
    const item = await this.itemsRepository.findOne({
      where: { collection_id: collectionId, artwork_id: artworkId },
    });
    if (!item) throw new NotFoundException('Artwork not in collection');
    await this.itemsRepository.remove(item);
    return { removed: true };
  }

  async deleteCollection(userId: string, collectionId: string) {
    const collection = await this.getOwnedCollection(userId, collectionId);
    await this.collectionsRepository.remove(collection);
    return { deleted: true };
  }

  private async getOwnedCollection(userId: string, collectionId: string) {
    const collection = await this.collectionsRepository.findOne({
      where: { id: collectionId },
    });
    if (!collection) throw new NotFoundException('Collection not found');
    if (collection.user_id !== userId) throw new ForbiddenException();
    return collection;
  }
}
