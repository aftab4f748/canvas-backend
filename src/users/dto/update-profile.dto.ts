import { IsString, IsOptional, MaxLength, IsUrl } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'Digital artist based in NYC',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/avatars/user.png' })
  @IsOptional()
  @IsUrl()
  avatar_url?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/covers/cover.png' })
  @IsOptional()
  @IsUrl()
  cover_url?: string;
}
