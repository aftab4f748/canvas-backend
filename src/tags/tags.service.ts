import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';
import { Artwork } from '../artworks/entities/artwork.entity';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
  ) {}

  async findArtworksByTag(tagName: string, page = 1, limit = 20) {
    const tag = await this.tagsRepository.findOne({
      where: { name: tagName.toLowerCase() },
    });

    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    const [artworks, total] = await this.artworksRepository
      .createQueryBuilder('artwork')
      .innerJoin('artwork.tags', 'tag', 'tag.id = :tagId', { tagId: tag.id })
      .leftJoinAndSelect('artwork.user', 'user')
      .leftJoinAndSelect('artwork.tags', 'allTags')
      .orderBy('artwork.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { artworks, total, page, limit, tag: tag.name };
  }

  async getPopularTags(limit = 20) {
    const tags = await this.tagsRepository
      .createQueryBuilder('tag')
      .loadRelationCountAndMap('tag.artworkCount', 'tag.artworks')
      .orderBy('tag.name', 'ASC')
      .limit(limit)
      .getMany();

    return tags;
  }
}
