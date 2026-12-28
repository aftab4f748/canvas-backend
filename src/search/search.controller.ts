import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchType } from './dto/search-query.dto';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @ApiOperation({
    summary:
      'Search artworks and/or users. Mature content filtered by user settings when authenticated.',
  })
  @ApiQuery({ name: 'q', description: 'Search query string' })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: SearchType,
    description: 'Scope of search: artworks, users, or all (default)',
  })
  @ApiQuery({
    name: 'cursor',
    required: false,
    description: 'Pagination cursor',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of results (max 50)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns matching artworks and/or users',
  })
  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  search(
    @CurrentUser() user: User,
    @Query('q') q: string,
    @Query('type') type?: SearchType,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    return this.searchService.search(
      q,
      type || SearchType.ALL,
      cursor,
      Math.min(limit || 20, 50),
      user?.id,
    );
  }
}
