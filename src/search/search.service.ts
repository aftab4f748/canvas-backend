import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Artwork } from '../artworks/entities/artwork.entity';
import { User } from '../users/entities/user.entity';
import { SearchType } from './dto/search-query.dto';

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async search(
    query: string,
    type: SearchType = SearchType.ALL,
    cursor?: string,
    limit = 20,
    userId?: string,
  ) {
    let showMature = false;
    if (userId) {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
        select: ['id', 'show_mature_content'],
      });
      showMature = user?.show_mature_content ?? false;
    }

    const result: { artworks?: any; users?: any } = {};

    if (type === SearchType.ALL || type === SearchType.ARTWORKS) {
      result.artworks = await this.searchArtworks(
        query,
        showMature,
        cursor,
        limit,
      );
    }

    if (type === SearchType.ALL || type === SearchType.USERS) {
      result.users = await this.searchUsers(
        query,
        type === SearchType.ALL ? undefined : cursor,
        limit,
      );
    }

    return result;
  }

  private async searchArtworks(
    query: string,
    showMature: boolean,
    cursor?: string,
    limit = 20,
  ) {
    const qb = this.artworksRepository
      .createQueryBuilder('artwork')
      .leftJoinAndSelect('artwork.user', 'user')
      .leftJoinAndSelect('artwork.tags', 'tags')
      .where(
        '(artwork.title ILIKE :query OR artwork.description ILIKE :query)',
        { query: `%${query}%` },
      )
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

  private async searchUsers(query: string, cursor?: string, limit = 20) {
    const qb = this.usersRepository
      .createQueryBuilder('user')
      .select([
        'user.id',
        'user.username',
        'user.bio',
        'user.avatar_url',
        'user.followers_count',
        'user.following_count',
        'user.created_at',
      ])
      .where('user.username ILIKE :query', { query: `%${query}%` })
      .orderBy('user.created_at', 'DESC')
      .addOrderBy('user.id', 'DESC')
      .take(limit + 1);

    if (cursor) {
      const cursorEntity = await this.usersRepository.findOne({
        where: { id: cursor },
        select: ['id', 'created_at'],
      });
      if (cursorEntity) {
        qb.andWhere(
          '(user.created_at < :cursorDate OR (user.created_at = :cursorDate AND user.id < :cursorId))',
          { cursorDate: cursorEntity.created_at, cursorId: cursor },
        );
      }
    }

    const users = await qb.getMany();
    const hasNext = users.length > limit;
    if (hasNext) users.pop();

    return {
      data: users,
      nextCursor: hasNext ? users[users.length - 1].id : null,
    };
  }
}
