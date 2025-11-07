import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import * as speakeasy from 'speakeasy';
import { PrismaService } from 'src/prisma/prisma.service';
import * as QRCode from 'qrcode';
import { hash } from 'argon2';
import { AuthService } from './auth.service';
import { Request } from 'express';

@Injectable()
export class TwoFactorAuthenticationService {
  constructor(
    private readonly jwtService: JwtService,
    private userService: UserService,
    private prisma: PrismaService,
    private authService: AuthService,
  ) {}

  async updateSecretKey(userId: string, secret: string) {
    return this.prisma.users.update({
      where: { user_id: userId },
      data: {
        totp_secret: secret,
      },
    });
  }

  async disableUser2FA(userId: string): Promise<any> {
    return this.prisma.users.update({
      where: { user_id: userId },
      data: {
        totp_secret: null,
        is_2fa_enabled: false,
      },
    });
  }

  async enable2FA(userId: string): Promise<{ qrcode: string }> {
    const user = await this.userService.findOne(userId);

    if (user?.is_2fa_enabled && user.totp_secret) {
      const existingUrl = speakeasy.otpauthURL({
        secret: user.totp_secret,
        label: `${user.username}`,
        issuer: 'BitStakeNet',
        encoding: 'base32',
      });

      const existingQr = await QRCode.toDataURL(existingUrl);
      return { qrcode: existingQr };
    }

    const secret = speakeasy.generateSecret().base32;
    const otpauthUrl = speakeasy.otpauthURL({
      secret,
      label: `${user?.username}`,
      issuer: 'BitStakeNet',
      encoding: 'base32',
    });

    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    await this.updateSecretKey(user?.user_id!, secret);

    return { qrcode: qrCodeDataUrl };
  }

  async disable2FA(userId: string): Promise<{ message: string }> {
    const user = await this.userService.findOne(userId);
    if (!user?.is_2fa_enabled) {
      return { message: '2FA is already disabled' };
    }
    await this.disableUser2FA(userId);
    return { message: '2FA disabled successfully' };
  }

  async validate2FAToken(
    userId: string,
    token: string,
  ): Promise<{ verified: boolean }> {
    try {
      const user = await this.userService.findOne(userId);
      const verified = speakeasy.totp.verify({
        secret: user?.totp_secret!,
        token,
        encoding: 'base32',
        window: 2,
      });

      console.log('Secret:', user?.totp_secret);
      console.log('Token to verify:', token);

      if (!verified) {
        return { verified: false };
      } else {
        await this.prisma.users.update({
          where: { user_id: userId },
          data: { is_2fa_enabled: true },
        });
      }
      return { verified: true };
    } catch (error) {
      throw new UnauthorizedException('Error verifying token');
    }
  }

  async validate2FATokenSubsequently(
    token: string,
    tempToken: string,
    request?: Request,
  ): Promise<any> {
    const payload = this.jwtService.verify(tempToken);
    const user = await this.userService.findOne(payload.sub);
    if (!user) return { verified: false };

    try {
      const verified = speakeasy.totp.verify({
        secret: user?.totp_secret!,
        token,
        encoding: 'base32',
        window: 2,
      });

      if (!verified) throw new UnauthorizedException('Invalid code');

      const { accessToken, refreshToken } =
        await this.authService.generateTokens(user.user_id);
      const hashedRefreshToken = await hash(refreshToken);
      await this.userService.updateHashedRefreshToken(
        user.user_id,
        hashedRefreshToken,
      );

      if (request) {
        await this.authService.updateOrCreateSessionFromRequest(
          user.user_id,
          refreshToken,
          request,
        );
      }

      const wallet = await this.prisma.wallets.findUnique({
        where: { user_id: user.user_id },
      });

      const isProfileComplete = await this.userService.isProfileComplete(user);

      return {
        id: user.user_id,
        name: user.username,
        accessToken,
        refreshToken,
        isProfileComplete,
        profile_pic_url: user.profile_pic_url,
        bio: user.bio,
        email: user.email,
        walletAddress: wallet?.wallet_address || null,
      };
    } catch {
      throw new UnauthorizedException('Error verifying token');
    }
  }
}
