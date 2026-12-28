import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddArtworkDto {
  @ApiProperty({
    description: 'UUID of the artwork to add to the paid gallery',
  })
  @IsUUID()
  artwork_id: string;
}
