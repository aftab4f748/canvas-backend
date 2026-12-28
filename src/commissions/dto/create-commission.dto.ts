import { IsString, IsUUID, IsNumber, Min, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommissionDto {
  @ApiProperty({ description: 'UUID of the artist to commission' })
  @IsUUID()
  artist_id: string;

  @ApiProperty({ example: 'Portrait of my character', maxLength: 200 })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({
    example: 'Full-body portrait, semi-realistic style, warm colours.',
    maxLength: 5000,
  })
  @IsString()
  @MaxLength(5000)
  description: string;

  @ApiProperty({
    description: 'Offered price in USD',
    example: 75.0,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  price: number;
}
