import {
  Controller,
  Post,
  Get,
  Body,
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
import { PaidGalleriesService } from './paid-galleries.service';
import { CreatePaidGalleryDto } from './dto/create-paid-gallery.dto';
import { AddArtworkDto } from './dto/add-artwork.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SubscriptionGuard } from '../common/guards/subscription.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('paid-galleries')
@Controller('paid-galleries')
export class PaidGalleriesController {
  constructor(private paidGalleriesService: PaidGalleriesService) {}

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a paid gallery (subscribers only)' })
  @ApiResponse({ status: 201, description: 'Paid gallery created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Active subscription required' })
  @UseGuards(JwtAuthGuard, SubscriptionGuard)
  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreatePaidGalleryDto) {
    return this.paidGalleriesService.create(user.id, dto);
  }

  @ApiOperation({ summary: 'Get all paid galleries for a user' })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'Returns list of paid galleries' })
  @Get(':userId')
  findByUser(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.paidGalleriesService.findByUserId(userId);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Add an artwork to a paid gallery (owner only)' })
  @ApiParam({ name: 'id', description: 'Paid gallery UUID' })
  @ApiResponse({ status: 201, description: 'Artwork added to gallery' })
  @ApiResponse({ status: 403, description: 'Not the owner of this gallery' })
  @UseGuards(JwtAuthGuard)
  @Post(':id/add-artwork')
  addArtwork(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Body() dto: AddArtworkDto,
  ) {
    return this.paidGalleriesService.addArtwork(id, dto.artwork_id, user.id);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Purchase a paid gallery to unlock its content' })
  @ApiParam({ name: 'id', description: 'Paid gallery UUID' })
  @ApiResponse({
    status: 201,
    description: 'Purchase recorded, content is now unlocked',
  })
  @ApiResponse({ status: 403, description: 'Cannot purchase your own gallery' })
  @ApiResponse({ status: 409, description: 'Already purchased' })
  @UseGuards(JwtAuthGuard)
  @Post(':id/purchase')
  purchase(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.paidGalleriesService.purchase(id, user.id);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get gallery content (owner or buyers only)' })
  @ApiParam({ name: 'id', description: 'Paid gallery UUID' })
  @ApiResponse({
    status: 200,
    description: 'Returns gallery with items (buyers/owner) or metadata only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Get(':id/content')
  getContent(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.paidGalleriesService.getGalleryContent(id, user.id);
  }
}
