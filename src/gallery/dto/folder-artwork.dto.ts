import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FolderArtworkDto {
  @ApiProperty({ description: 'UUID of the artwork to add or remove' })
  @IsUUID()
  artworkId: string;
}
