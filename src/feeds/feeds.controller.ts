import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { FeedsService } from './feeds.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('feed')
@ApiBearerAuth('access-token')
@Controller('feed')
export class FeedsController {
  constructor(private feedsService: FeedsService) {}

  @ApiOperation({
    summary: 'Get personalized feed (following or explore/trending)',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['following', 'explore'],
    description: 'Feed type: following (default) or explore/trending',
  })
  @ApiQuery({
    name: 'cursor',
    required: false,
    description: 'Pagination cursor (last artwork ID)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of results (max 100)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated artworks with nextCursor',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Get()
  async getFeed(
    @CurrentUser() user: User,
    @Query('type') type?: 'following' | 'explore',
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    const result = await this.feedsService.getFeed(
      user.id,
      type || 'following',
      cursor,
      Math.min(limit || 20, 100),
    );

    return result;
  }

  @ApiOperation({
    summary: 'Get feed (explore/trending)',
  })
  @ApiQuery({
    name: 'cursor',
    required: false,
    description: 'Pagination cursor (last artwork ID)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of results (max 100)',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated artworks with nextCursor',
  })
  @Get('explore')
  async getFeedWithoutLogin(
    @CurrentUser() user: User,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    const result = await this.feedsService.getFeedWithoutLogin(
      user.id,
      cursor,
      Math.min(limit || 20, 100),
    );
    return result;
  }
}
