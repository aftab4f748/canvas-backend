import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ArtworksModule } from './artworks/artworks.module';
import { UploadsModule } from './uploads/uploads.module';
import { LikesModule } from './likes/likes.module';
import { CommentsModule } from './comments/comments.module';
import { FollowsModule } from './follows/follows.module';
import { FeedsModule } from './feeds/feeds.module';
import { NotificationsModule } from './notifications/notifications.module';
import { TagsModule } from './tags/tags.module';
import { GalleryModule } from './gallery/gallery.module';
import { CollectionsModule } from './collections/collections.module';
import { CommissionsModule } from './commissions/commissions.module';
import { SearchModule } from './search/search.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaidGalleriesModule } from './paid-galleries/paid-galleries.module';
import { AiModule } from './ai/ai.module';
import { configuration } from './config/configuration';
import { database } from './config/database';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env', // Use project root .env file
      load: [configuration],
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => database(configService),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    ArtworksModule,
    UploadsModule,
    LikesModule,
    CommentsModule,
    FollowsModule,
    FeedsModule,
    NotificationsModule,
    TagsModule,
    GalleryModule,
    CollectionsModule,
    CommissionsModule,
    SearchModule,
    SubscriptionsModule,
    PaidGalleriesModule,
    AiModule,
  ],
})
export class AppModule {}
