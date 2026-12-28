import {
  Controller,
  Get,
  Post,
  Patch,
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
import { CommissionsService } from './commissions.service';
import { CreateCommissionDto } from './dto/create-commission.dto';
import { UpdateCommissionStatusDto } from './dto/update-commission-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('commissions')
@ApiBearerAuth('access-token')
@Controller('commissions')
@UseGuards(JwtAuthGuard)
export class CommissionsController {
  constructor(private commissionsService: CommissionsService) {}

  @ApiOperation({ summary: 'Create a commission request' })
  @ApiResponse({ status: 201, description: 'Commission request created' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateCommissionDto) {
    return this.commissionsService.create(user.id, dto);
  }

  @ApiOperation({ summary: 'Get a commission by ID' })
  @ApiParam({ name: 'id', description: 'Commission UUID' })
  @ApiResponse({ status: 200, description: 'Returns the commission' })
  @ApiResponse({ status: 404, description: 'Commission not found' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.commissionsService.findById(id);
  }

  @ApiOperation({
    summary: 'List commissions for current user (as artist or client)',
  })
  @ApiQuery({
    name: 'role',
    required: false,
    enum: ['artist', 'client'],
    description: 'Filter by role (default: client)',
  })
  @ApiResponse({ status: 200, description: 'Returns list of commissions' })
  @Get()
  findByUser(
    @CurrentUser() user: User,
    @Query('role') role: 'artist' | 'client' = 'client',
  ) {
    return this.commissionsService.findByUser(user.id, role);
  }

  @ApiOperation({ summary: 'Update commission status' })
  @ApiParam({ name: 'id', description: 'Commission UUID' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  @ApiResponse({
    status: 403,
    description: 'Not authorized to update this commission',
  })
  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCommissionStatusDto,
  ) {
    return this.commissionsService.updateStatus(user.id, id, dto.status);
  }
}
