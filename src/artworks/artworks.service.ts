import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Artwork } from './entities/artwork.entity';
import { CreateArtworkDto } from './dto/create-artwork.dto';
import { Tag } from '../tags/entities/tag.entity';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class ArtworksService {
  constructor(
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
    private subscriptionsService: SubscriptionsService,
  ) {}

  async create(userId: string, createArtworkDto: CreateArtworkDto) {
    const { tags: tagNames, ...artworkData } = createArtworkDto;

    // Only subscribed users can schedule posts
    if (artworkData.publish_at) {
      const isSubscribed =
        await this.subscriptionsService.isUserSubscribed(userId);
      if (!isSubscribed) {
        throw new ForbiddenException(
          'Active subscription required to schedule posts',
        );
      }
    }

    const artwork = this.artworksRepository.create({
      ...artworkData,
      user_id: userId,
    });

    if (tagNames && tagNames.length > 0) {
      const uniqueNames = [
        ...new Set(tagNames.map((n) => n.toLowerCase().trim())),
      ];
      const tags = await Promise.all(
        uniqueNames.map(async (name) => {
          let tag = await this.tagsRepository.findOne({ where: { name } });
          if (!tag) {
            tag = this.tagsRepository.create({ name });
            await this.tagsRepository.save(tag);
          }
          return tag;
        }),
      );
      artwork.tags = tags;
    }

    return this.artworksRepository.save(artwork);
  }

  async findById(id: string) {
    const artwork = await this.artworksRepository.findOne({
      where: { id },
      relations: ['user', 'tags'],
    });

    if (!artwork) {
      throw new NotFoundException('Artwork not found');
    }

    const { user, ...rest } = artwork;
    const { password: _password, ...safeUser } = user;
    return { ...rest, user: safeUser };
  }

  async findByUserId(userId: string, cursor?: string, limit = 20) {
    const qb = this.artworksRepository
      .createQueryBuilder('artwork')
      .leftJoinAndSelect('artwork.tags', 'tags')
      .where('artwork.user_id = :userId', { userId })
      .orderBy('artwork.created_at', 'DESC')
      .addOrderBy('artwork.id', 'DESC')
      .take(limit + 1);

    if (cursor) {
      const cursorEntity = await this.artworksRepository.findOne({
        where: { id: cursor },
        select: ['id', 'created_at'],
      });
      if (cursorEntity) {
        qb.andWhere(
          '(artwork.created_at < :cursorDate OR (artwork.created_at = :cursorDate AND artwork.id < :cursorId))',
          { cursorDate: cursorEntity.created_at, cursorId: cursor },
        );
      }
    }

    const artworks = await qb.getMany();
    const hasNext = artworks.length > limit;
    if (hasNext) artworks.pop();

    return {
      data: artworks,
      nextCursor: hasNext ? artworks[artworks.length - 1].id : null,
    };
  }

  async delete(id: string, userId: string) {
    const artwork = await this.artworksRepository.findOne({
      where: { id },
    });

    if (!artwork) {
      throw new NotFoundException('Artwork not found');
    }

    if (artwork.user_id !== userId) {
      throw new ForbiddenException('You can only delete your own artworks');
    }

    await this.artworksRepository.remove(artwork);
    return { deleted: true };
  }
}
