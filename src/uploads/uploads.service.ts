import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import * as path from 'path';

@Injectable()
export class UploadsService {
  constructor(private configService: ConfigService) {}

  async uploadImage(file: Express.Multer.File): Promise<{
    imageUrl: string;
    thumbnailUrl: string;
  }> {
    const ext = path.extname(file.originalname);
    const filename = `${uuid()}${ext}`;

    // Mock S3 upload - replace with actual AWS S3 SDK in production
    const bucket = this.configService.get<string>(
      'AWS_S3_BUCKET',
      'artivault-uploads',
    );
    const region = this.configService.get<string>('AWS_REGION', 'us-east-1');

    const imageUrl = `https://${bucket}.s3.${region}.amazonaws.com/artworks/${filename}`;
    const thumbnailUrl = `https://${bucket}.s3.${region}.amazonaws.com/thumbnails/${filename}`;

    // TODO: Implement actual S3 upload using @aws-sdk/client-s3
    // TODO: Generate thumbnail using Sharp

    return { imageUrl, thumbnailUrl };
  }
}
