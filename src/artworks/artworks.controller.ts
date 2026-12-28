import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ArtworksService } from './artworks.service';
import { CreateArtworkDto } from './dto/create-artwork.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('artworks')
@Controller()
export class ArtworksController {
  constructor(private artworksService: ArtworksService) {}

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a new artwork' })
  @ApiResponse({ status: 201, description: 'Artwork created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Subscription required to schedule posts',
  })
  @UseGuards(JwtAuthGuard)
  @Post('artworks')
  create(
    @CurrentUser() user: User,
    @Body() createArtworkDto: CreateArtworkDto,
  ) {
    return this.artworksService.create(user.id, createArtworkDto);
  }

  @ApiOperation({ summary: 'Get artwork by ID' })
  @ApiParam({ name: 'id', description: 'Artwork UUID' })
  @ApiResponse({
    status: 200,
    description: 'Returns the artwork with user and tags',
  })
  @ApiResponse({ status: 404, description: 'Artwork not found' })
  @Get('artworks/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.artworksService.findById(id);
  }

  @ApiOperation({ summary: 'Get artworks by user ID (cursor-paginated)' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiQuery({
    name: 'cursor',
    required: false,
    description: 'Pagination cursor (last artwork ID)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of results (max 50)',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated artworks with nextCursor',
  })
  @Get('users/:id/artworks')
  findByUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    return this.artworksService.findByUserId(
      id,
      cursor,
      Math.min(limit || 20, 50),
    );
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete an artwork (owner only)' })
  @ApiParam({ name: 'id', description: 'Artwork UUID' })
  @ApiResponse({ status: 200, description: 'Artwork deleted' })
  @ApiResponse({ status: 403, description: 'Not the owner of this artwork' })
  @ApiResponse({ status: 404, description: 'Artwork not found' })
  @UseGuards(JwtAuthGuard)
  @Delete('artworks/:id')
  delete(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.artworksService.delete(id, user.id);
  }
}
