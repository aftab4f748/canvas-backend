import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaidGallery } from './entities/paid-gallery.entity';
import { PaidGalleryItem } from './entities/paid-gallery-item.entity';
import { PaidGalleryPurchase } from './entities/paid-gallery-purchase.entity';
import { Artwork } from '../artworks/entities/artwork.entity';
import { CreatePaidGalleryDto } from './dto/create-paid-gallery.dto';

@Injectable()
export class PaidGalleriesService {
  constructor(
    @InjectRepository(PaidGallery)
    private galleriesRepository: Repository<PaidGallery>,
    @InjectRepository(PaidGalleryItem)
    private itemsRepository: Repository<PaidGalleryItem>,
    @InjectRepository(PaidGalleryPurchase)
    private purchasesRepository: Repository<PaidGalleryPurchase>,
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
  ) {}

  async create(userId: string, dto: CreatePaidGalleryDto) {
    const gallery = this.galleriesRepository.create({
      user_id: userId,
      ...dto,
    });
    return this.galleriesRepository.save(gallery);
  }

  async findByUserId(userId: string) {
    return this.galleriesRepository.find({
      where: { user_id: userId },
      relations: ['items', 'items.artwork'],
      order: { created_at: 'DESC' },
    });
  }

  async addArtwork(galleryId: string, artworkId: string, userId: string) {
    const gallery = await this.galleriesRepository.findOne({
      where: { id: galleryId },
    });

    if (!gallery) {
      throw new NotFoundException('Paid gallery not found');
    }

    if (gallery.user_id !== userId) {
      throw new ForbiddenException('You can only manage your own galleries');
    }

    const artwork = await this.artworksRepository.findOne({
      where: { id: artworkId },
    });

    if (!artwork) {
      throw new NotFoundException('Artwork not found');
    }

    if (artwork.user_id !== userId) {
      throw new ForbiddenException('You can only add your own artworks');
    }

    const existing = await this.itemsRepository.findOne({
      where: { gallery_id: galleryId, artwork_id: artworkId },
    });

    if (existing) {
      throw new ConflictException('Artwork already in this gallery');
    }

    const item = this.itemsRepository.create({
      gallery_id: galleryId,
      artwork_id: artworkId,
    });

    return this.itemsRepository.save(item);
  }

  async purchase(galleryId: string, userId: string) {
    const gallery = await this.galleriesRepository.findOne({
      where: { id: galleryId },
    });

    if (!gallery) {
      throw new NotFoundException('Paid gallery not found');
    }

    if (gallery.user_id === userId) {
      throw new ForbiddenException('You cannot purchase your own gallery');
    }

    const existing = await this.purchasesRepository.findOne({
      where: { user_id: userId, gallery_id: galleryId },
    });

    if (existing) {
      throw new ConflictException('You have already purchased this gallery');
    }

    const purchase = this.purchasesRepository.create({
      user_id: userId,
      gallery_id: galleryId,
    });

    return this.purchasesRepository.save(purchase);
  }

  async getGalleryContent(galleryId: string, userId: string) {
    const gallery = await this.galleriesRepository.findOne({
      where: { id: galleryId },
      relations: ['items', 'items.artwork'],
    });

    if (!gallery) {
      throw new NotFoundException('Paid gallery not found');
    }

    // Owner can always see their own gallery content
    if (gallery.user_id === userId) {
      return gallery;
    }

    // Check if user has purchased
    const purchase = await this.purchasesRepository.findOne({
      where: { user_id: userId, gallery_id: galleryId },
    });

    if (!purchase) {
      // Return gallery metadata without content
      const { items: _items, ...metadata } = gallery;
      return { ...metadata, items: [], is_purchased: false };
    }

    return { ...gallery, is_purchased: true };
  }
}
