import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CollectionsService } from './collections.service';
import { CollectionsController } from './collections.controller';
import { Collection } from './entities/collection.entity';
import { CollectionItem } from './entities/collection-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Collection, CollectionItem])],
  controllers: [CollectionsController],
  providers: [CollectionsService],
})
export class CollectionsModule {}
