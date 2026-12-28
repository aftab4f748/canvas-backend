import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import {
  Subscription,
  SubscriptionStatus,
} from './entities/subscription.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class SubscriptionsService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Subscription)
    private subscriptionsRepository: Repository<Subscription>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private configService: ConfigService,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY'),
    );
  }

  async createCheckoutSession(userId: string, priceId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let subscription = await this.subscriptionsRepository.findOne({
      where: { user_id: userId },
    });

    let customerId: string;

    if (subscription?.stripe_customer_id) {
      customerId = subscription.stripe_customer_id;
    } else {
      const customer = await this.stripe.customers.create({
        email: user.email,
        metadata: { user_id: userId },
      });
      customerId = customer.id;
    }

    if (!subscription) {
      subscription = this.subscriptionsRepository.create({
        user_id: userId,
        stripe_customer_id: customerId,
        status: SubscriptionStatus.INACTIVE,
      });
      await this.subscriptionsRepository.save(subscription);
    } else if (!subscription.stripe_customer_id) {
      subscription.stripe_customer_id = customerId;
      await this.subscriptionsRepository.save(subscription);
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: this.configService.get<string>('STRIPE_SUCCESS_URL'),
      cancel_url: this.configService.get<string>('STRIPE_CANCEL_URL'),
      metadata: { user_id: userId },
    });

    return { session_id: session.id, url: session.url };
  }

  async getMySubscription(userId: string) {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { user_id: userId },
    });

    if (!subscription) {
      return { status: SubscriptionStatus.INACTIVE, is_subscribed: false };
    }

    const isActive =
      subscription.status === SubscriptionStatus.ACTIVE &&
      (!subscription.expires_at || subscription.expires_at > new Date());

    return {
      ...subscription,
      is_subscribed: isActive,
    };
  }

  async handleWebhook(signature: string, payload: Buffer) {
    const webhookSecret = this.configService.get<string>(
      'STRIPE_WEBHOOK_SECRET',
    );

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret,
      );
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await this.handleCheckoutCompleted(session);
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await this.handlePaymentFailed(invoice);
        break;
      }
    }

    return { received: true };
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.user_id;
    if (!userId) return;

    const subscription = await this.subscriptionsRepository.findOne({
      where: { user_id: userId },
    });

    if (subscription) {
      subscription.status = SubscriptionStatus.ACTIVE;
      subscription.expires_at = null;
      await this.subscriptionsRepository.save(subscription);
    }
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice) {
    const customerId = invoice.customer as string;
    if (!customerId) return;

    const subscription = await this.subscriptionsRepository.findOne({
      where: { stripe_customer_id: customerId },
    });

    if (subscription) {
      subscription.status = SubscriptionStatus.INACTIVE;
      await this.subscriptionsRepository.save(subscription);
    }
  }

  async isUserSubscribed(userId: string): Promise<boolean> {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { user_id: userId, status: SubscriptionStatus.ACTIVE },
    });

    if (!subscription) return false;
    if (subscription.expires_at && subscription.expires_at < new Date())
      return false;

    return true;
  }
}
