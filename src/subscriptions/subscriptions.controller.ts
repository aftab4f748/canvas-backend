import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  Headers,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { Request } from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { CreateCheckoutSessionDto } from './dto/create-checkout-session.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@ApiTags('subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Create a Stripe checkout session to start a subscription',
  })
  @ApiResponse({
    status: 201,
    description: 'Returns checkout session URL and ID',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Post('checkout-session')
  createCheckoutSession(
    @CurrentUser() user: User,
    @Body() dto: CreateCheckoutSessionDto,
  ) {
    return this.subscriptionsService.createCheckoutSession(
      user.id,
      dto.price_id,
    );
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get current subscription status for authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns subscription status and details',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMySubscription(@CurrentUser() user: User) {
    return this.subscriptionsService.getMySubscription(user.id);
  }

  @ApiOperation({
    summary: 'Stripe webhook endpoint (called by Stripe, not clients)',
  })
  @ApiHeader({
    name: 'stripe-signature',
    description: 'Stripe webhook signature for payload verification',
    required: true,
  })
  @ApiResponse({ status: 200, description: 'Webhook received and processed' })
  @ApiResponse({ status: 400, description: 'Invalid webhook signature' })
  @Post('webhook')
  handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: Request,
  ) {
    return this.subscriptionsService.handleWebhook(
      signature,
      req.body as Buffer,
    );
  }
}
