import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { Artwork } from '../artworks/entities/artwork.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @InjectRepository(Artwork)
    private artworksRepository: Repository<Artwork>,
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: string, createCommentDto: CreateCommentDto) {
    const artwork = await this.artworksRepository.findOne({
      where: { id: createCommentDto.artwork_id },
    });

    if (!artwork) {
      throw new NotFoundException('Artwork not found');
    }

    const comment = this.commentsRepository.create({
      ...createCommentDto,
      user_id: userId,
    });

    await this.commentsRepository.save(comment);
    await this.artworksRepository.increment(
      { id: createCommentDto.artwork_id },
      'comments_count',
      1,
    );

    // Notify artwork owner
    await this.notificationsService.create(
      artwork.user_id,
      userId,
      NotificationType.COMMENT,
      artwork.id,
    );

    return this.commentsRepository.findOne({
      where: { id: comment.id },
      relations: ['user'],
    });
  }

  async delete(commentId: string, userId: string) {
    const comment = await this.commentsRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.user_id !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentsRepository.remove(comment);
    await this.artworksRepository.decrement(
      { id: comment.artwork_id },
      'comments_count',
      1,
    );

    return { deleted: true };
  }

  async findByArtwork(artworkId: string, cursor?: string, limit = 20) {
    const qb = this.commentsRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user')
      .leftJoinAndSelect('comment.replies', 'replies')
      .leftJoinAndSelect('replies.user', 'replyUser')
      .where('comment.artwork_id = :artworkId', { artworkId })
      .andWhere('comment.parent_id IS NULL')
      .orderBy('comment.created_at', 'DESC')
      .addOrderBy('comment.id', 'DESC')
      .take(limit + 1);

    if (cursor) {
      const cursorEntity = await this.commentsRepository.findOne({
        where: { id: cursor },
        select: ['id', 'created_at'],
      });
      if (cursorEntity) {
        qb.andWhere(
          '(comment.created_at < :cursorDate OR (comment.created_at = :cursorDate AND comment.id < :cursorId))',
          { cursorDate: cursorEntity.created_at, cursorId: cursor },
        );
      }
    }

    const comments = await qb.getMany();
    const hasNext = comments.length > limit;
    if (hasNext) comments.pop();

    return {
      data: comments,
      nextCursor: hasNext ? comments[comments.length - 1].id : null,
    };
  }
}
