import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeedsService } from './feeds.service';
import { FeedsController } from './feeds.controller';
import { Artwork } from '../artworks/entities/artwork.entity';
import { Follow } from '../follows/entities/follow.entity';
import { Like } from '../likes/entities/like.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Artwork, Follow, Like, User])],
  controllers: [FeedsController],
  providers: [FeedsService],
})
export class FeedsModule {}
