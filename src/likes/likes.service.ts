import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from './entities/like.entity';
import { Artwork } from '../artworks/entities/artwork.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(Like)
    private likesRepository: Repository<Like>,
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
    private notificationsService: NotificationsService,
  ) {}

  async like(userId: string, artworkId: string) {
    const existing = await this.likesRepository.findOne({
      where: { user_id: userId, artwork_id: artworkId },
    });

    if (existing) {
      throw new ConflictException('Already liked');
    }

    const artwork = await this.artworksRepository.findOne({
      where: { id: artworkId },
    });

    if (!artwork) {
      throw new NotFoundException('Artwork not found');
    }

    const like = this.likesRepository.create({
      user_id: userId,
      artwork_id: artworkId,
    });
    await this.likesRepository.save(like);

    await this.artworksRepository.increment(
      { id: artworkId },
      'likes_count',
      1,
    );

    // Notify artwork owner (skips self-likes internally)
    await this.notificationsService.create(
      artwork.user_id,
      userId,
      NotificationType.LIKE,
      artworkId,
    );

    return { liked: true };
  }

  async unlike(userId: string, artworkId: string) {
    const like = await this.likesRepository.findOne({
      where: { user_id: userId, artwork_id: artworkId },
    });

    if (!like) {
      throw new NotFoundException('Like not found');
    }

    await this.likesRepository.remove(like);
    await this.artworksRepository.decrement(
      { id: artworkId },
      'likes_count',
      1,
    );

    return { liked: false };
  }
}
