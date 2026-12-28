import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { plainToInstance } from 'class-transformer';
import { User } from '../users/entities/user.entity';
import { Token } from './entities/token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { MailService } from '../mail/mail.service';
import { DEVICE_TYPE } from '../common/constants/enum';

interface DeviceInfo {
  device_id?: string;
  device_name?: string;
  device_type?: DEVICE_TYPE;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Token)
    private tokensRepository: Repository<Token>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersRepository.findOne({
      where: [{ email: registerDto.email }, { username: registerDto.username }],
    });

    if (existingUser) {
      throw new ConflictException('Username or email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const user = await this.usersRepository.save(
      this.usersRepository.create({ ...registerDto, password: hashedPassword }),
    );

    await this.issueAndSendVerificationToken(user);

    return { user: plainToInstance(User, user) };
  }

  async login(loginDto: LoginDto, deviceInfo: DeviceInfo = {}) {
    const user = await this.usersRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user || !(await bcrypt.compare(loginDto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user, deviceInfo);

    return { user: plainToInstance(User, user), ...tokens };
  }

  async verifyEmail(token: string) {
    // Validate JWT signature and expiry
    let payload: { sub: string; purpose: string };
    try {
      payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_EMAIL_VERIFICATION_SECRET'),
      });
    } catch {
      throw new BadRequestException('Invalid or expired verification token');
    }

    if (payload.purpose !== 'email-verification') {
      throw new BadRequestException('Invalid token');
    }

    const user = await this.usersRepository.findOne({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.is_email_verified) {
      return { message: 'Email is already verified' };
    }

    // Compare hashes to prevent reuse
    const incomingHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    if (
      !user.email_verification_token ||
      user.email_verification_token !== incomingHash
    ) {
      throw new BadRequestException(
        'Invalid or already used verification token',
      );
    }

    if (
      !user.email_verification_expires ||
      new Date() > user.email_verification_expires
    ) {
      throw new BadRequestException(
        'Verification token has expired. Please request a new one.',
      );
    }

    // Mark verified and clear token fields
    user.is_email_verified = true;
    user.email_verification_token = null;
    user.email_verification_expires = null;
    await this.usersRepository.save(user);

    return { message: 'Email verified successfully' };
  }

  async resendVerification(userId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException();
    }

    if (user.is_email_verified) {
      throw new BadRequestException('Email is already verified');
    }

    // Throttle: block resend if a fresh token was issued less than 2 minutes ago
    if (
      user.email_verification_expires &&
      user.email_verification_expires.getTime() - Date.now() > 28 * 60 * 1000
    ) {
      throw new BadRequestException(
        'Please wait before requesting another verification email',
      );
    }

    await this.issueAndSendVerificationToken(user);

    return { message: 'Verification email sent' };
  }

  async refreshTokens(refreshToken: string) {
    let payload: { sub: string; tid: string };

    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenRecord = await this.tokensRepository.findOne({
      where: { id: payload.tid, user_id: payload.sub, logout_at: IsNull() },
    });

    if (
      !tokenRecord?.hashed_refresh_token ||
      !(await bcrypt.compare(refreshToken, tokenRecord.hashed_refresh_token))
    ) {
      // Token reuse detected — revoke all sessions for this user
      await this.revokeAllSessions(payload.sub);
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    const user = await this.usersRepository.findOne({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    // Rotate: issue new tokens, update the existing session record
    return this.rotateTokens(user, tokenRecord);
  }

  async logout(userId: string, tokenId: string) {
    await this.tokensRepository.update(
      { id: tokenId, user_id: userId, logout_at: IsNull() },
      { logout_at: new Date(), hashed_refresh_token: null },
    );
    return { success: true };
  }

  async logoutAll(userId: string) {
    await this.revokeAllSessions(userId);
    return { success: true };
  }

  async getProfile(userId: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return plainToInstance(User, user);
  }

  // ─── Private helpers ─────────────────────────────────────────────────────────

  private async issueAndSendVerificationToken(user: User): Promise<void> {
    // Sign a short-lived JWT dedicated to email verification
    const rawToken = await this.jwtService.signAsync(
      { sub: user.id, purpose: 'email-verification' },
      {
        secret: this.configService.get<string>('JWT_EMAIL_VERIFICATION_SECRET'),
        expiresIn: '30m',
      },
    );

    // Store only the hash — the raw token travels via email link only
    user.email_verification_token = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');
    user.email_verification_expires = new Date(Date.now() + 30 * 60 * 1000);
    await this.usersRepository.save(user);

    await this.mailService.sendVerificationEmail(
      user.email,
      user.username,
      rawToken,
    );
  }

  private async generateTokens(user: User, deviceInfo: DeviceInfo) {
    // Create a session record first to get its id for the JWT payload
    const tokenRecord = await this.tokensRepository.save(
      this.tokensRepository.create({
        user_id: user.id,
        login_at: new Date(),
        device_id: deviceInfo.device_id ?? null,
        device_name: deviceInfo.device_name ?? null,
        device_type: deviceInfo.device_type ?? null,
        hashed_refresh_token: null,
      }),
    );

    return this.rotateTokens(user, tokenRecord);
  }

  private async rotateTokens(user: User, tokenRecord: Token) {
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, tid: tokenRecord.id },
      {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: this.configService.get<string>(
          'JWT_EXPIRATION',
          '15m',
        ) as any,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, tid: tokenRecord.id },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>(
          'JWT_REFRESH_EXPIRATION',
          '7d',
        ) as any,
      },
    );

    tokenRecord.hashed_refresh_token = await bcrypt.hash(refreshToken, 10);
    await this.tokensRepository.save(tokenRecord);

    return { accessToken, refreshToken };
  }

  private async revokeAllSessions(userId: string) {
    await this.tokensRepository.update(
      { user_id: userId, logout_at: IsNull() },
      { logout_at: new Date(), hashed_refresh_token: null },
    );
  }
}
