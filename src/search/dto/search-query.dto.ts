import { IsString, IsOptional, IsEnum, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SearchType {
  ARTWORKS = 'artworks',
  USERS = 'users',
  ALL = 'all',
}

export class SearchQueryDto {
  @ApiProperty({
    example: 'dragon',
    description: 'Search query string',
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  q: string;

  @ApiPropertyOptional({
    enum: SearchType,
    default: SearchType.ALL,
    description: 'Scope: artworks, users, or all',
  })
  @IsOptional()
  @IsEnum(SearchType)
  type?: SearchType = SearchType.ALL;

  @ApiPropertyOptional({ description: 'Cursor for pagination' })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({
    description: 'Number of results (max 50)',
    type: Number,
  })
  @IsOptional()
  limit?: number;
}
