import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findByUsername(username: string) {
    const user = await this.usersRepository.findOne({
      where: { username },
      select: [
        'id',
        'username',
        'email',
        'bio',
        'avatar_url',
        'cover_url',
        'followers_count',
        'following_count',
        'created_at',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findById(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    await this.usersRepository.update(userId, updateProfileDto);
    return this.findById(userId);
  }

  async updateSettings(userId: string, updateSettingsDto: UpdateSettingsDto) {
    await this.usersRepository.update(userId, updateSettingsDto);
    return this.findById(userId);
  }
}
