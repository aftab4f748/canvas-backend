import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCheckoutSessionDto {
  @ApiProperty({
    description: 'Stripe Price ID for the subscription plan',
    example: 'price_1OxxxxxxxxxxxxxABC',
  })
  @IsString()
  price_id: string;
}
