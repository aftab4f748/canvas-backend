import {
  Controller,
  Post,
  Delete,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { LikesService } from './likes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('likes')
@ApiBearerAuth('access-token')
@Controller('likes')
@UseGuards(JwtAuthGuard)
export class LikesController {
  constructor(private likesService: LikesService) {}

  @ApiOperation({ summary: 'Like an artwork' })
  @ApiParam({ name: 'artworkId', description: 'Artwork UUID' })
  @ApiResponse({ status: 201, description: 'Artwork liked successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 409, description: 'Already liked' })
  @Post(':artworkId')
  like(
    @CurrentUser() user: User,
    @Param('artworkId', ParseUUIDPipe) artworkId: string,
  ) {
    return this.likesService.like(user.id, artworkId);
  }

  @ApiOperation({ summary: 'Unlike an artwork' })
  @ApiParam({ name: 'artworkId', description: 'Artwork UUID' })
  @ApiResponse({ status: 200, description: 'Artwork unliked successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Delete(':artworkId')
  unlike(
    @CurrentUser() user: User,
    @Param('artworkId', ParseUUIDPipe) artworkId: string,
  ) {
    return this.likesService.unlike(user.id, artworkId);
  }
}
