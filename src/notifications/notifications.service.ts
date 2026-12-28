import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async create(
    userId: string,
    actorId: string,
    type: NotificationType,
    entityId?: string,
  ) {
    // Do not notify self-actions
    if (userId === actorId) return null;

    const notification = this.notificationsRepository.create({
      user_id: userId,
      actor_id: actorId,
      type,
      entity_id: entityId,
    });

    return this.notificationsRepository.save(notification);
  }

  async findByUser(userId: string, cursor?: string, limit = 20) {
    const qb = this.notificationsRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.actor', 'actor')
      .where('notification.user_id = :userId', { userId })
      .orderBy('notification.created_at', 'DESC')
      .addOrderBy('notification.id', 'DESC')
      .take(limit + 1);

    if (cursor) {
      const cursorEntity = await this.notificationsRepository.findOne({
        where: { id: cursor },
        select: ['id', 'created_at'],
      });
      if (cursorEntity) {
        qb.andWhere(
          '(notification.created_at < :cursorDate OR (notification.created_at = :cursorDate AND notification.id < :cursorId))',
          { cursorDate: cursorEntity.created_at, cursorId: cursor },
        );
      }
    }

    const notifications = await qb.getMany();
    const hasNext = notifications.length > limit;
    if (hasNext) notifications.pop();

    return {
      data: notifications,
      nextCursor: hasNext ? notifications[notifications.length - 1].id : null,
    };
  }

  async markAllAsRead(userId: string) {
    await this.notificationsRepository.update(
      { user_id: userId, is_read: false },
      { is_read: true },
    );

    return { success: true };
  }

  async getUnreadCount(userId: string) {
    const count = await this.notificationsRepository.count({
      where: { user_id: userId, is_read: false },
    });

    return { count };
  }
}
