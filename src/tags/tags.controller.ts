import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { TagsService } from './tags.service';

@ApiTags('tags')
@Controller('tags')
export class TagsController {
  constructor(private tagsService: TagsService) {}

  @ApiOperation({ summary: 'Get popular tags ordered by artwork count' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of tags to return (default 20)',
  })
  @ApiResponse({ status: 200, description: 'Returns list of popular tags' })
  @Get('popular')
  getPopularTags(@Query('limit') limit?: number) {
    return this.tagsService.getPopularTags(limit || 20);
  }

  @ApiOperation({ summary: 'Get artworks by tag name (paginated)' })
  @ApiParam({ name: 'tagName', description: 'Tag name to search by' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Returns artworks matching the tag',
  })
  @Get(':tagName/artworks')
  findArtworksByTag(
    @Param('tagName') tagName: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.tagsService.findArtworksByTag(tagName, page || 1, limit || 20);
  }
}
