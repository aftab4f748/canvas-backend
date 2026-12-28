import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaidGalleriesService } from './paid-galleries.service';
import { PaidGalleriesController } from './paid-galleries.controller';
import { PaidGallery } from './entities/paid-gallery.entity';
import { PaidGalleryItem } from './entities/paid-gallery-item.entity';
import { PaidGalleryPurchase } from './entities/paid-gallery-purchase.entity';
import { Artwork } from '../artworks/entities/artwork.entity';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PaidGallery,
      PaidGalleryItem,
      PaidGalleryPurchase,
      Artwork,
    ]),
    SubscriptionsModule,
  ],
  controllers: [PaidGalleriesController],
  providers: [PaidGalleriesService],
})
export class PaidGalleriesModule {}
