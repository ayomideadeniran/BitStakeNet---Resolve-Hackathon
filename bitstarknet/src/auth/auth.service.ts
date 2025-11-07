import {
  BadRequestException,
  Body,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/user/user.service';
import { hash, verify } from 'argon2';
import { AuthJwtPayload } from './types/auth-jwtPayload';
import { JwtService } from '@nestjs/jwt';
import refreshConfig from './config/refresh.config';
import { ConfigType } from '@nestjs/config';
import { SignupUserDto } from 'src/user/dto/signup-user.dto';
import { ResetPasswordDto } from './dto/verify-email.dto';
import { AuthHelperEmailOtpService } from './auth-helper-email-otp.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UAParser } from 'ua-parser-js';
import { Request as REQ } from 'express';
import jwtConfig from './config/jwt.config';
import axios from 'axios';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    @Inject(refreshConfig.KEY)
    private refreshTokenConfig: ConfigType<typeof refreshConfig>,
    @Inject(jwtConfig.KEY)
    private readonly jwtCfg: ConfigType<typeof jwtConfig>,
    private readonly authHelperEmailOtpService: AuthHelperEmailOtpService,
  ) {}

  async registerUser(@Body() signupUserDto: SignupUserDto) {
    const user = await this.userService.findByEmail(signupUserDto.email);
    if (user) throw new ConflictException('User already exists');
    const createdUser = await this.userService.createUser(signupUserDto);
    return createdUser;
  }

  async validateLocalUser(identifier: string, password: string) {
    const user = await this.userService.findByEmailOrUsername(identifier);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    const isPasswordMatched = await verify(user.password, password);
    if (!isPasswordMatched) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return {
      id: user.user_id,
      name: user.username,
    };
  }

  async login(
    userId: string,
    name?: string,
    role?: string,
    rememberMe = false,
    request?: any,
  ) {
    console.log('ENDPOINT HIT');
    const user = await this.prismaService.users.findUnique({
      where: { user_id: userId },
      include: { wallets: true },
    });

    if (!user) throw new NotFoundException('User not found');

    if (user.is_2fa_enabled && user.totp_secret) {
      const tempToken = await this.jwtService.signAsync(
        { sub: userId, twofa_pending: true },
        {
          privateKey: this.jwtCfg.privateKey,
          algorithm: 'RS256',
          expiresIn: '5m',
        },
      );

      return {
        twofaRequired: true,
        tempToken,
        id: userId,
        name: user.username,
      };
    }

    const { accessToken, refreshToken } = await this.generateTokens(
      userId,
      rememberMe,
    );
    const isProfileComplete = this.userService.isProfileComplete(user);
    const hashedRefreshToken = await hash(refreshToken);
    await this.userService.updateHashedRefreshToken(userId, hashedRefreshToken);

    if (request) {
      await this.updateOrCreateSessionFromRequest(
        userId,
        refreshToken,
        request,
      );
    }

    let wallet = user.wallets;

    if (!wallet) {
      try {
        const response = await axios.post(
          'https://services.cavos.xyz/api/v1/external/deploy',
          {
            network: 'sepolia',
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.CAVOS_ORG_SECRET}`,
              'Content-Type': 'application/json',
            },
          },
        );

        if (!response.data.success) {
          throw new Error('Cavos deployment failed');
        }

        const { public_key, private_key, address } = response.data.data;

        wallet = await this.prismaService.wallets.create({
          data: {
            wallet_address: address,
            user_id: userId,
            private_key,
            public_key,
          },
        });
      } catch (err) {
        console.error(
          'Wallet deployment failed:',
          err.response?.data || err.message,
        );
        throw new InternalServerErrorException('Wallet deployment failed');
      }
    }

    return {
      twofaRequired: false,
      id: userId,
      name: user.username,
      accessToken,
      refreshToken,
      isProfileComplete,
      profile_pic_url: user.profile_pic_url,
      bio: user.bio,
      email: user.email,
      walletAddress: wallet.wallet_address,
    };
  }

  async generateTokens(userId: string, rememberMe = false) {
    const accessTokenExpiresIn = rememberMe ? '1d' : '1h';
    const refreshTokenExpiresIn = rememberMe ? '30d' : '7d';
    const payload: AuthJwtPayload = { sub: userId };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        privateKey: this.jwtCfg.privateKey,
        algorithm: 'RS256',
        expiresIn: accessTokenExpiresIn,
      }),
      this.jwtService.signAsync(payload, {
        privateKey: this.jwtCfg.privateKey,
        algorithm: 'RS256',
        expiresIn: refreshTokenExpiresIn,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async validateJwtUser(userId: string) {
    const user = await this.userService.findOne(userId);
    if (!user) throw new UnauthorizedException('User not found');
    const currentUser = { id: user.user_id };
    return currentUser;
  }

  async validateRefreshToken(userId: string, refreshToken?: string) {
    const user = await this.userService.findOne(userId);
    if (!user) throw new UnauthorizedException('User not found');
    if (user.hashed_refresh_token === null || refreshToken === undefined) {
      throw new Error('Refresh token is missing.');
    }
    const isRefreshTokenMatched = await verify(
      user.hashed_refresh_token,
      refreshToken,
    );

    if (!isRefreshTokenMatched)
      throw new UnauthorizedException('Invalid refresh token!');
    const currentUser = { id: user.user_id };
    return currentUser;
  }

  async refreshToken(userId: string, name: string, request?: REQ) {
    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isProfileComplete = this.userService.isProfileComplete(user);
    const { accessToken, refreshToken } = await this.generateTokens(userId);
    const hashedRefreshToken = await hash(refreshToken);
    await this.userService.updateHashedRefreshToken(userId, hashedRefreshToken);

    if (request) {
      await this.updateOrCreateSessionFromRequest(
        userId,
        refreshToken,
        request,
      );
    }

    return {
      id: userId,
      name: user.username,
      accessToken,
      refreshToken,
      isProfileComplete,
      profile_pic_url: user.profile_pic_url,
      bio: user.bio,
      email: user.email,
    };
  }

  async validateGoogleUser(signupUserDto: SignupUserDto) {
    const user = await this.userService.findByEmail(signupUserDto.email);
    if (user) return user;
    return await this.userService.createUser(signupUserDto);
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const user = await this.userService.findOne(resetPasswordDto.user_id);
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }

    await this.authHelperEmailOtpService.resetOtp(
      resetPasswordDto.user_id,
      resetPasswordDto.otp,
    );

    const hashedPassword = await hash(resetPasswordDto.newPassword);

    await this.prismaService.users.update({
      where: { user_id: resetPasswordDto.user_id },
      data: { password: hashedPassword },
    });

    await this.userService.updateHashedRefreshToken(
      resetPasswordDto.user_id,
      null,
    );

    return {
      success: true,
      message:
        'Password successfully reset. Please log in with your new password.',
    };
  }

  async getUserByEmail(email: string) {
    if (!email) {
      throw new NotFoundException('Email query parameter is required');
    }
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException(`User with email "${email}" not found`);
    }
    return user;
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const isValid = await verify(user.password, dto.currentPassword);
    if (!isValid) {
      throw new UnauthorizedException('Current password is incorrect.');
    }
    const sameAsOld = await verify(user.password, dto.newPassword);
    if (sameAsOld) {
      throw new BadRequestException('New password must be different.');
    }

    const hashedNewPassword = await hash(dto.newPassword);
    await this.prismaService.users.update({
      where: { user_id: userId },
      data: { password: hashedNewPassword },
    });

    await this.userService.updateHashedRefreshToken(userId, null);

    return {
      success: true,
      message: 'Password changed successfully. Please log in again.',
    };
  }

  // Active sessions
  async updateOrCreateSessionFromRequest(
    userId: string,
    refreshToken: string,
    request: REQ,
  ) {
    const userAgent = request.headers['user-agent'] || '';
    const ipAddress = request.ip || request.connection?.remoteAddress || '';
    console.log('=====================', ipAddress);

    // Parse user agent details using ua-parser-js
    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    const hashedRefreshToken = await hash(refreshToken);

    // Try to find an existing active session for this user and device
    const existingSession = await this.prismaService.sessions.findFirst({
      where: {
        user_id: userId,
        user_agent: userAgent,
        active: true,
      },
    });

    if (existingSession) {
      // Update existing session
      return this.prismaService.sessions.update({
        where: { session_id: existingSession.session_id },
        data: {
          refresh_token_hash: hashedRefreshToken,
          last_activity: new Date(),
          ip_address: ipAddress,
          browser_name: result.browser.name,
          browser_version: result.browser.version,
          os_name: result.os.name,
          os_version: result.os.version,
          device_vendor: result.device.vendor,
          device_model: result.device.model,
          device_type: result.device.type,
          active: true,
        },
      });
    } else {
      // Create new session
      return this.prismaService.sessions.create({
        data: {
          user_id: userId,
          user_agent: userAgent,
          browser_name: result.browser.name,
          browser_version: result.browser.version,
          os_name: result.os.name,
          os_version: result.os.version,
          device_vendor: result.device.vendor,
          device_model: result.device.model,
          device_type: result.device.type,
          ip_address: ipAddress,
          refresh_token_hash: hashedRefreshToken,
          active: true,
          last_activity: new Date(),
        },
      });
    }
  }

  async signOut(userId: string, sessionId?: string) {
    if (sessionId) {
      await this.prismaService.sessions.update({
        where: { session_id: sessionId },
        data: { active: false },
      });
    } else {
      await this.prismaService.sessions.updateMany({
        where: { user_id: userId, active: true },
        data: { active: false },
      });
    }
    return await this.userService.updateHashedRefreshToken(userId, null);
  }

  async revokeAllSessions(userId: string) {
    const result = await this.prismaService.sessions.updateMany({
      where: {
        user_id: userId,
        active: true,
      },
      data: {
        active: false,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException('No active sessions found for this user');
    }

    return result;
  }

  async getUserSessions(userId: string) {
    return this.prismaService.sessions.findMany({
      where: {
        user_id: userId,
        active: true,
      },
      orderBy: {
        last_activity: 'desc',
      },
    });
  }

  // check if user has a wallet
  async userHasWallet(userId: string): Promise<boolean> {
    const wallet = await this.prismaService.wallets.findUnique({
      where: { user_id: userId },
    });
    return wallet !== null;
  }
}
