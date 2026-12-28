import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CommissionStatus } from '../entities/commission.entity';

export class UpdateCommissionStatusDto {
  @ApiProperty({
    enum: CommissionStatus,
    example: CommissionStatus.ACCEPTED,
    description: 'New status for the commission',
  })
  @IsEnum(CommissionStatus)
  status: CommissionStatus;
}
