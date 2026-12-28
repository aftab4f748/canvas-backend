import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Artwork } from '../artworks/entities/artwork.entity';
import { Follow } from '../follows/entities/follow.entity';
import { Like } from '../likes/entities/like.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class FeedsService {
  constructor(
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
    @InjectRepository(Follow)
    private followsRepository: Repository<Follow>,
    @InjectRepository(Like)
    private likesRepository: Repository<Like>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async getFeed(
    userId: string,
    type: 'following' | 'explore' = 'following',
    cursor?: string,
    limit = 20,
  ) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: ['id', 'show_mature_content'],
    });
    const showMature = user?.show_mature_content ?? false;

    if (type === 'following') {
      return this.getFollowingFeed(userId, showMature, cursor, limit);
    }
    return this.getExploreFeed(showMature, cursor, limit);
  }

  async getFeedWithoutLogin(userId: string, cursor?: string, limit = 20) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: ['id', 'show_mature_content'],
    });
    const showMature = user?.show_mature_content ?? false;

    return this.getExploreFeed(showMature, cursor, limit);
  }

  private async getFollowingFeed(
    userId: string,
    showMature: boolean,
    cursor?: string,
    limit = 20,
  ) {
    const follows = await this.followsRepository.find({
      where: { follower_id: userId },
      select: ['following_id'],
    });

    const followingIds = follows.map((f) => f.following_id);

    if (followingIds.length === 0) {
      return { data: [], nextCursor: null };
    }

    const qb = this.artworksRepository
      .createQueryBuilder('artwork')
      .leftJoinAndSelect('artwork.user', 'user')
      .leftJoinAndSelect('artwork.tags', 'tags')
      .where('artwork.user_id IN (:...followingIds)', { followingIds })
      .andWhere('(artwork.publish_at IS NULL OR artwork.publish_at <= :now)', {
        now: new Date(),
      })
      .orderBy('artwork.created_at', 'DESC')
      .addOrderBy('artwork.id', 'DESC')
      .take(limit + 1);

    if (!showMature) {
      qb.andWhere('artwork.is_mature = :isMature', { isMature: false });
    }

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

  private async getExploreFeed(
    showMature: boolean,
    cursor?: string,
    limit = 20,
  ) {
    // Trending: rank by likes received in the last 24 hours, fallback to latest
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const qb = this.artworksRepository
      .createQueryBuilder('artwork')
      .leftJoinAndSelect('artwork.user', 'user')
      .leftJoinAndSelect('artwork.tags', 'tags')
      .loadRelationCountAndMap(
        'artwork.recentLikesCount',
        'artwork.likes',
        'recentLike',
        (sqb) =>
          sqb.andWhere('recentLike.created_at >= :oneDayAgo', { oneDayAgo }),
      )
      .where('(artwork.publish_at IS NULL OR artwork.publish_at <= :now)', {
        now: new Date(),
      })
      .orderBy('artwork.created_at', 'DESC')
      .addOrderBy('artwork.id', 'DESC')
      .take(limit + 1);

    if (!showMature) {
      qb.andWhere('artwork.is_mature = :isMature', { isMature: false });
    }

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

    // Sort by trending score: recent likes count (descending), then by created_at (descending)
    artworks.sort((a, b) => {
      const aLikes = (a as any).recentLikesCount || 0;
      const bLikes = (b as any).recentLikesCount || 0;
      if (bLikes !== aLikes) return bLikes - aLikes;
      return b.created_at.getTime() - a.created_at.getTime();
    });

    return {
      data: artworks,
      nextCursor: hasNext ? artworks[artworks.length - 1].id : null,
    };
  }
}
