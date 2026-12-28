import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { Artwork } from '../artworks/entities/artwork.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Artwork, User])],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
