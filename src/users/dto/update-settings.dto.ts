import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSettingsDto {
  @ApiPropertyOptional({
    description: 'Allow mature/NSFW artworks to appear in feed and search',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  show_mature_content?: boolean;
}
