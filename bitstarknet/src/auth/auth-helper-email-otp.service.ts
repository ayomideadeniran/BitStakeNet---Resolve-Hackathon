import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  GenerateEmailDto,
  GeneratePasswordResetEmailDto,
} from './dto/email-verification.dto';
import { UserService } from 'src/user/user.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { EmailTemplateService } from './email-template-service';
import { createTransport, Transporter } from 'nodemailer';
import { randomInt } from 'crypto';
import { hash, verify } from 'argon2';
import { SendEmailDto } from './dto/send-email.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';

@Injectable()
export class AuthHelperEmailOtpService {
  private mailTransport: Transporter;

  constructor(
    private readonly userService: UserService,
    private readonly prismaService: PrismaService,
    private readonly emailTemplateService: EmailTemplateService,
  ) {
    this.mailTransport = createTransport({
      host: 'mail.starkhaven.xyz',
      port: 465,
      secure: true,
      auth: {
        user: 'info@starkhaven.xyz',
        pass: 'jumavic@9118',
      },
    });
  }

  async generateEmailVerification(
    generateEmailVerificationDto: GenerateEmailDto,
  ) {
    const user = await this.userService.findByEmail(
      generateEmailVerificationDto.email,
    );
    if (!user) throw new UnauthorizedException('User not found');

    if (user.is_verified) {
      throw new UnprocessableEntityException('Account already verified');
    }

    const otp = await this.generateOtp(user.user_id, 'VERIFICATION');

    const htmlContent = this.emailTemplateService.renderVerificationTemplate({
      username: user.username,
      otp: otp,
    });

    await this.sendEmail({
      subject: 'Verify Your BitStakeNet Account',
      recipient: user.email,
      html: htmlContent,
      text: `Hi ${user.username},\n\nPlease use the following code to verify your BitStakeNet account: ${otp}\n\nThis code expires in 30 minutes.\n\nRegards,\nThe BitStakeNet Team`,
    });
  }

  async generatePasswordReset(
    generatePasswordResetDto: GeneratePasswordResetEmailDto,
  ) {
    const user = await this.userService.findByEmail(
      generatePasswordResetDto.email,
    );
    if (!user) throw new UnauthorizedException('User not found');

    const otp = await this.generateOtp(user.user_id, 'RESET');
    const htmlContent = this.emailTemplateService.renderPasswordResetTemplate({
      username: user.username,
      otp: otp,
    });

    await this.sendEmail({
      subject: 'Reset Your BitStakeNet Password',
      recipient: user.email,
      html: htmlContent,
      text: `Hi ${user.username},\n\nPlease use the following code to reset your BitStakeNet password: ${otp}\n\nThis code expires in 30 minutes.\n\nRegards,\nThe BitStakeNet Team`,
    });
  }

  private async generateOtp(
    user_id: string,
    purpose: string,
    size = 6,
  ): Promise<string> {
    const now = new Date();
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
    const recentOtp = await this.prismaService.otps.findFirst({
      where: {
        user_id,
        created_at: {
          gte: oneMinuteAgo,
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    if (recentOtp) {
      throw new UnprocessableEntityException(
        'Please wait at least 1 minute before requesting a new OTP.',
      );
    }

    function generateOtpFunc(size): string {
      const max = Math.pow(10, size);
      const randomNumber = randomInt(0, max);
      return randomNumber.toString().padStart(size, '0');
    }

    const otp = generateOtpFunc(size);
    const hashedOtp = await hash(otp);
    const expires_at = new Date(now.getTime() + 30 * 60 * 1000);
    await this.prismaService.otps.create({
      data: {
        code_hash: hashedOtp,
        user_id,
        expires_at,
        purpose: purpose,
      },
    });
    return otp;
  }

  private async sendEmail(sendEmailDto: SendEmailDto) {
    const { recipient, subject, html, text } = sendEmailDto;

    const mailOptions = {
      from: {
        name: 'BitStakeNet',
        address: 'info@starkhaven.xyz',
      },
      to: recipient,
      subject,
      html,
      text,
    };

    try {
      await this.mailTransport.sendMail(mailOptions);
      return { success: true };
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto) {
    const { user_id, otp } = verifyEmailDto;

    const user = await this.userService.findOne(user_id);
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }

    if (user.is_verified) {
      throw new UnprocessableEntityException('Account already verified.');
    }

    await this.verifyOtp(user_id, otp);

    await this.prismaService.users.update({
      where: { user_id },
      data: { is_verified: true },
    });

    return {
      success: true,
      message: 'Email successfully verified.',
    };
  }

  async verifyOtp(user_id: string, otp: string): Promise<boolean> {
    const validOtp = await this.prismaService.otps.findFirst({
      where: {
        user_id,
        purpose: 'VERIFICATION',
        expires_at: { gte: new Date() },
        verified_at: null, // Only unverified OTPs
      },
      orderBy: { created_at: 'desc' },
    });

    if (!validOtp) {
      throw new UnauthorizedException('Invalid or expired verification code.');
    }

    const isOtpMatch = await verify(validOtp.code_hash, otp);
    if (!isOtpMatch) {
      throw new UnauthorizedException('Invalid verification code.');
    }

    // Mark as verified instead of deleting
    await this.prismaService.otps.update({
      where: { otp_id: validOtp.otp_id },
      data: { verified_at: new Date() },
    });

    return true;
  }

  async resetOtp(user_id: string, otp: string): Promise<boolean> {
    const validOtp = await this.prismaService.otps.findFirst({
      where: {
        user_id,
        purpose: 'RESET',
        expires_at: { gte: new Date() },
        verified_at: null, // Only unverified OTPs
      },
      orderBy: { created_at: 'desc' },
    });

    if (!validOtp) {
      throw new UnauthorizedException('Invalid or expired reset code.');
    }

    const isOtpMatch = await verify(validOtp.code_hash, otp);
    if (!isOtpMatch) {
      throw new UnauthorizedException('Invalid reset code.');
    }

    await this.prismaService.otps.delete({
      where: { otp_id: validOtp.otp_id },
    });

    await this.prismaService.otps.deleteMany({
      where: {
        user_id,
        purpose: 'RESET',
      },
    });

    return true;
  }

  async deactivateAccount(
    userId: string,
  ): Promise<{ success: boolean; message: string }> {
    const user = await this.userService.findOne(userId);
    if (!user) throw new NotFoundException('User not found.');

    await this.prismaService.users.update({
      where: { user_id: userId },
      data: { is_active: false },
    });

    const htmlContent =
      this.emailTemplateService.renderDeactivateAccountTemplate({
        username: user.username,
        deactivation_date: new Date().toUTCString(),
        reactivation_link: `https://weebee.com/reactivate?user=${userId}`,
      });

    await this.sendEmail({
      subject: 'Your BitStakeNet Account Has Been Deactivated',
      recipient: user.email,
      html: htmlContent,
      text: `Hi ${user.username},\n\nYour BitStakeNet account was deactivated on ${new Date().toUTCString()}.\nYou can reactivate anytime by visiting https://weebee.com/reactivate.\n\nRegards,\nThe BitStakeNet Team`,
    });

    return { success: true, message: 'Account successfully deactivated.' };
  }

  async deleteAccount(
    userId: string,
  ): Promise<{ success: boolean; message: string }> {
    const user = await this.userService.findOne(userId);
    if (!user) throw new NotFoundException('User not found.');

    await this.userService.updateHashedRefreshToken(userId, null);

    await this.prismaService.users.delete({
      where: { user_id: userId },
    });

    const htmlContent = this.emailTemplateService.renderDeleteAccountTemplate({
      username: user.username,
      deletion_date: new Date().toUTCString(),
    });

    await this.sendEmail({
      subject: 'Your BitStakeNet Account Has Been Deleted',
      recipient: user.email,
      html: htmlContent,
      text: `Hi ${user.username},\n\nYour BitStakeNet account was permanently deleted on ${new Date().toUTCString()}.\nIf you did not request this, please contact support immediately.\n\nRegards,\nThe BitStakeNet Team`,
    });

    return { success: true, message: 'Account permanently deleted.' };
  }
}
