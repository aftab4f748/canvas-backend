import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Follow } from './entities/follow.entity';
import { User } from '../users/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../notifications/entities/notification.entity';

@Injectable()
export class FollowsService {
  constructor(
    @InjectRepository(Follow)
    private followsRepository: Repository<Follow>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private notificationsService: NotificationsService,
  ) {}

  async follow(followerId: string, followingId: string) {
    if (followerId === followingId) {
      throw new BadRequestException('Cannot follow yourself');
    }

    const targetUser = await this.usersRepository.findOne({
      where: { id: followingId },
    });

    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.followsRepository.findOne({
      where: { follower_id: followerId, following_id: followingId },
    });

    if (existing) {
      throw new ConflictException('Already following');
    }

    const follow = this.followsRepository.create({
      follower_id: followerId,
      following_id: followingId,
    });
    await this.followsRepository.save(follow);

    await this.usersRepository.increment(
      { id: followingId },
      'followers_count',
      1,
    );
    await this.usersRepository.increment(
      { id: followerId },
      'following_count',
      1,
    );

    // Notify the followed user
    await this.notificationsService.create(
      followingId,
      followerId,
      NotificationType.FOLLOW,
    );

    return { following: true };
  }

  async unfollow(followerId: string, followingId: string) {
    const follow = await this.followsRepository.findOne({
      where: { follower_id: followerId, following_id: followingId },
    });

    if (!follow) {
      throw new NotFoundException('Not following this user');
    }

    await this.followsRepository.remove(follow);

    await this.usersRepository.decrement(
      { id: followingId },
      'followers_count',
      1,
    );
    await this.usersRepository.decrement(
      { id: followerId },
      'following_count',
      1,
    );

    return { following: false };
  }

  async getFollowers(userId: string, page = 1, limit = 20) {
    const [follows, total] = await this.followsRepository.findAndCount({
      where: { following_id: userId },
      relations: ['follower'],
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      users: follows.map((f) => f.follower),
      total,
      page,
      limit,
    };
  }

  async getFollowing(userId: string, page = 1, limit = 20) {
    const [follows, total] = await this.followsRepository.findAndCount({
      where: { follower_id: userId },
      relations: ['following'],
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      users: follows.map((f) => f.following),
      total,
      page,
      limit,
    };
  }
}
