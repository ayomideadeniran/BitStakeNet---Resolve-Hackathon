import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/user/user.service';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtModule } from '@nestjs/jwt';
import jwtConfig from './config/jwt.config';
import { ConfigModule } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';
import refreshConfig from './config/refresh.config';
import googleOauthConfig from './config/google-oauth.config';
import { GoogleStrategy } from './strategies/google.strategy';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from './guards/roles/roles.guard';
import { EmailTemplateService } from './email-template-service';
import { AuthHelperEmailOtpService } from './auth-helper-email-otp.service';
import { TwoFactorAuthenticationService } from './two-factor-authentication.service';
import { JwksUtilService } from './jwks.util.service';
import { LightningStarknetSwapService } from './lightning-starknet-swap.service';

@Module({
  imports: [
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    ConfigModule.forFeature(refreshConfig),
    ConfigModule.forFeature(googleOauthConfig),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PrismaService,
    UserService,
    LocalStrategy,
    JwtStrategy,
    RefreshTokenStrategy,
    GoogleStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // @UseGuards(JwtAuthGuard) on all the endpoints
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard, // @UseGuards(RolesGuard) on all the endpoints
    },
    EmailTemplateService,
    AuthHelperEmailOtpService,
    TwoFactorAuthenticationService,
    JwksUtilService,
    LightningStarknetSwapService,
  ],
  exports: [JwtModule],
})
export class AuthModule {}
