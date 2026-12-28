import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Commission } from './entities/commission.entity';
import { CreateCommissionDto } from './dto/create-commission.dto';
import { CommissionStatus } from './entities/commission.entity';

@Injectable()
export class CommissionsService {
  constructor(
    @InjectRepository(Commission)
    private commissionsRepository: Repository<Commission>,
  ) {}

  async create(clientId: string, dto: CreateCommissionDto) {
    const commission = this.commissionsRepository.create({
      ...dto,
      client_id: clientId,
    });
    return this.commissionsRepository.save(commission);
  }

  async findById(id: string) {
    const commission = await this.commissionsRepository.findOne({
      where: { id },
      relations: ['artist', 'client'],
    });
    if (!commission) throw new NotFoundException('Commission not found');
    return commission;
  }

  async findByUser(userId: string, role: 'artist' | 'client') {
    const where =
      role === 'artist' ? { artist_id: userId } : { client_id: userId };
    return this.commissionsRepository.find({
      where,
      relations: ['artist', 'client'],
      order: { created_at: 'DESC' },
    });
  }

  async updateStatus(
    userId: string,
    commissionId: string,
    status: CommissionStatus,
  ) {
    const commission = await this.commissionsRepository.findOne({
      where: { id: commissionId },
    });

    if (!commission) throw new NotFoundException('Commission not found');
    if (commission.artist_id !== userId && commission.client_id !== userId) {
      throw new ForbiddenException();
    }

    commission.status = status;
    return this.commissionsRepository.save(commission);
  }
}
