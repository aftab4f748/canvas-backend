import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: this.configService.get<number>('MAIL_PORT', 587),
      secure: this.configService.get<boolean>('MAIL_SECURE', false),
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASS'),
      },
    });
  }

  async sendVerificationEmail(
    to: string,
    username: string,
    token: string,
  ): Promise<void> {
    const appUrl = this.configService.get<string>('APP_URL');
    const verificationUrl = `${appUrl}/verify-email?token=${token}`;

    await this.transporter.sendMail({
      from: this.configService.get<string>(
        'MAIL_FROM',
        '"Artivault" <noreply@artivault.com>',
      ),
      to,
      subject: 'Verify your Artivault email',
      html: `
        <p>Hi ${username},</p>
        <p>Thanks for signing up! Please verify your email address by clicking the link below:</p>
        <p><a href="${verificationUrl}">Verify my email</a></p>
        <p>This link expires in 30 minutes.</p>
        <p>If you did not create an account, you can safely ignore this email.</p>
      `,
    });

    this.logger.log(`Verification email sent to ${to}`);
  }
}
