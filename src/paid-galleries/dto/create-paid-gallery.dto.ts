import { IsString, IsNumber, MaxLength, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaidGalleryDto {
  @ApiProperty({ example: 'Exclusive Concept Art Pack', maxLength: 200 })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: 'Price in USD', example: 9.99, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;
}
