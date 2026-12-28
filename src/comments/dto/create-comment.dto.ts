import { IsString, IsUUID, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ description: 'UUID of the artwork to comment on' })
  @IsUUID()
  artwork_id: string;

  @ApiProperty({
    example: 'Amazing work! Love the color palette.',
    maxLength: 2000,
  })
  @IsString()
  @MaxLength(2000)
  text: string;

  @ApiPropertyOptional({
    description: 'UUID of the parent comment (for threaded replies)',
  })
  @IsOptional()
  @IsUUID()
  parent_id?: string;
}
