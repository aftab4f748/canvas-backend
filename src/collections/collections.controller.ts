import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CollectionsService } from './collections.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { CollectionArtworkDto } from './dto/collection-artwork.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('collections')
@Controller('collections')
export class CollectionsController {
  constructor(private collectionsService: CollectionsService) {}

  @ApiOperation({ summary: "Get a user's collections (respects privacy)" })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiResponse({
    status: 200,
    description: 'Returns public (and own private) collections',
  })
  @Get('user/:userId')
  getUserCollections(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Req() req: any,
  ) {
    const requesterId = req.user?.id;
    return this.collectionsService.getUserCollections(userId, requesterId);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a new collection' })
  @ApiResponse({ status: 201, description: 'Collection created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateCollectionDto) {
    return this.collectionsService.create(user.id, dto);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Add an artwork to a collection' })
  @ApiParam({ name: 'id', description: 'Collection UUID' })
  @ApiResponse({ status: 201, description: 'Artwork added to collection' })
  @ApiResponse({ status: 403, description: 'Not the owner of this collection' })
  @UseGuards(JwtAuthGuard)
  @Post(':id/artworks')
  addArtwork(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CollectionArtworkDto,
  ) {
    return this.collectionsService.addArtwork(user.id, id, dto.artworkId);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Remove an artwork from a collection' })
  @ApiParam({ name: 'id', description: 'Collection UUID' })
  @ApiResponse({ status: 200, description: 'Artwork removed from collection' })
  @ApiResponse({ status: 403, description: 'Not the owner of this collection' })
  @UseGuards(JwtAuthGuard)
  @Delete(':id/artworks')
  removeArtwork(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CollectionArtworkDto,
  ) {
    return this.collectionsService.removeArtwork(user.id, id, dto.artworkId);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete a collection (owner only)' })
  @ApiParam({ name: 'id', description: 'Collection UUID' })
  @ApiResponse({ status: 200, description: 'Collection deleted' })
  @ApiResponse({ status: 403, description: 'Not the owner of this collection' })
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  deleteCollection(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.collectionsService.deleteCollection(user.id, id);
  }
}
