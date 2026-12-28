import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
import { GalleryService } from './gallery.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { FolderArtworkDto } from './dto/folder-artwork.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('gallery')
@Controller('gallery')
export class GalleryController {
  constructor(private galleryService: GalleryService) {}

  @ApiOperation({ summary: "Get a user's gallery folders with artworks" })
  @ApiParam({ name: 'userId', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'Returns gallery folders' })
  @Get(':userId')
  getUserGallery(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.galleryService.getUserGallery(userId);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a new gallery folder' })
  @ApiResponse({ status: 201, description: 'Folder created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Post('folder')
  createFolder(@CurrentUser() user: User, @Body() dto: CreateFolderDto) {
    return this.galleryService.createFolder(user.id, dto);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update a gallery folder (owner only)' })
  @ApiParam({ name: 'id', description: 'Folder UUID' })
  @ApiResponse({ status: 200, description: 'Folder updated successfully' })
  @ApiResponse({ status: 403, description: 'Not the owner of this folder' })
  @UseGuards(JwtAuthGuard)
  @Patch('folder/:id')
  updateFolder(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFolderDto,
  ) {
    return this.galleryService.updateFolder(user.id, id, dto);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Delete a gallery folder (owner only)' })
  @ApiParam({ name: 'id', description: 'Folder UUID' })
  @ApiResponse({ status: 200, description: 'Folder deleted' })
  @ApiResponse({ status: 403, description: 'Not the owner of this folder' })
  @UseGuards(JwtAuthGuard)
  @Delete('folder/:id')
  deleteFolder(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.galleryService.deleteFolder(user.id, id);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Add an artwork to a gallery folder' })
  @ApiParam({ name: 'id', description: 'Folder UUID' })
  @ApiResponse({ status: 201, description: 'Artwork added to folder' })
  @ApiResponse({ status: 403, description: 'Not the owner of this folder' })
  @UseGuards(JwtAuthGuard)
  @Post('folder/:id/add-artwork')
  addArtwork(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FolderArtworkDto,
  ) {
    return this.galleryService.addArtwork(user.id, id, dto.artworkId);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Remove an artwork from a gallery folder' })
  @ApiParam({ name: 'id', description: 'Folder UUID' })
  @ApiResponse({ status: 200, description: 'Artwork removed from folder' })
  @ApiResponse({ status: 403, description: 'Not the owner of this folder' })
  @UseGuards(JwtAuthGuard)
  @Delete('folder/:id/remove-artwork')
  removeArtwork(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FolderArtworkDto,
  ) {
    return this.galleryService.removeArtwork(user.id, id, dto.artworkId);
  }
}
