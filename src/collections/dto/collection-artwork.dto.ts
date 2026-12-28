import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CollectionArtworkDto {
  @ApiProperty({ description: 'UUID of the artwork to add or remove' })
  @IsUUID()
  artworkId: string;
}
