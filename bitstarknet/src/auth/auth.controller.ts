import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Request,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth/local-auth.guard';
import { RefreshAuthGuard } from './guards/refresh-auth/refresh-auth.guard';
import { GoogleAuthGuard } from './guards/google-auth/google-auth.guard';
import { Response } from 'express';
import { Public } from './decorators/auth-public.decorators';
import { Roles } from './decorators/role.decorator';
import { SignupUserDto } from 'src/user/dto/signup-user.dto';
import { ResetPasswordDto, VerifyEmailDto } from './dto/verify-email.dto';
import {
  GenerateEmailDto,
  GeneratePasswordResetEmailDto,
} from './dto/email-verification.dto';
import { AuthHelperEmailOtpService } from './auth-helper-email-otp.service';
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';
import { ChangePasswordDto } from './dto/change-password.dto';
import { TwoFactorAuthenticationService } from './two-factor-authentication.service';
import { UserService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { Request as REQ } from 'express';
import { JwksResponse, JwksUtilService } from './jwks.util.service';
import jwtConfig from './config/jwt.config';
import { ConfigType } from '@nestjs/config';
import { LightningStarknetSwapService } from './lightning-starknet-swap.service';

interface Enable2FADto {
  userId: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly authHelperEmailOtpService: AuthHelperEmailOtpService,
    private readonly twoFactorAuthenticatorService: TwoFactorAuthenticationService,
    private readonly jwksUtilService: JwksUtilService,
    @Inject(jwtConfig.KEY)
    private readonly jwtCfg: ConfigType<typeof jwtConfig>,
    private readonly lightningStarknetSwapService: LightningStarknetSwapService,
  ) {}

  @Public()
  @Post('signup')
  async registerUser(@Body() signupUserDto: SignupUserDto) {
    const user = await this.authService.registerUser(signupUserDto);
    return user;
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  loginUser(@Request() req) {
    return this.authService.login(
      req.user.id,
      req.user.name,
      req.user.role,
      req.body.rememberMe ?? false,
      req,
    );
  }

  @Patch('change-password')
  async changePassword(@Req() req, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }

  // @UseGuards(JwtAuthGuard)
  @Roles('ADMIN', 'EDITOR')
  @Get('protected')
  getAll(@Request() req) {
    return `Your user ID is ${req.user_id}`;
  }

  @Public()
  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  refreshToken(@Request() req) {
    return this.authService.refreshToken(req.user.id, req.user.name);
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google/login')
  googleLogin() {}

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleCallback(@Request() req, @Res() res: Response) {
    const { user_id } = req.user;
    const user = await this.userService.findOne(user_id);

    if (user?.is_2fa_enabled && user.totp_secret) {
      const tempToken = await this.jwtService.signAsync(
        { sub: user_id, twofa_pending: true },
        {
          privateKey: this.jwtCfg.privateKey,
          algorithm: 'RS256',
          expiresIn: '5m',
        },
      );
      return res.redirect(
        `http://localhost:5173/auth/google/callback?twofaRequired=true&tempToken=${tempToken}&id=${user.user_id}&name=${encodeURIComponent(
          user.username,
        )}`,
      );
    }
    const response = await this.authService.login(
      req.user.user_id,
      req.user.name,
      req.user.role,
      false,
      req,
    );
    res.redirect(
      `http://localhost:5173/auth/google/callback?id=${response.id}&name=${response.name}&accessToken=${response.accessToken}&refreshToken=${response.refreshToken}`,
    );
  }

  @Post('signout')
  signOut(@Req() req) {
    this.authService.signOut(req.user.id);
  }

  @Public()
  @Post('request-otp/verification')
  async generateEmailVerification(
    @Body() generateEmailVerificationDto: GenerateEmailDto,
  ) {
    return await this.authHelperEmailOtpService.generateEmailVerification(
      generateEmailVerificationDto,
    );
  }

  @Public()
  @Post('request-otp/reset')
  async generatePasswordReset(
    @Body() generatePasswordReset: GeneratePasswordResetEmailDto,
  ) {
    return await this.authHelperEmailOtpService.generatePasswordReset(
      generatePasswordReset,
    );
  }

  @Public()
  @Post('verify-email')
  async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
    return await this.authHelperEmailOtpService.verifyEmail(verifyEmailDto);
  }

  @Public()
  @Post('reset-password')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return await this.authService.resetPassword(resetPasswordDto);
  }

  @Public()
  @Get('by-email')
  async getUserByEmail(@Query('email') email: string) {
    return this.authService.getUserByEmail(email);
  }

  @Public()
  @Post('enable-2fa')
  async enable2FA(@Body() body: Enable2FADto): Promise<{ qrcode: string }> {
    const { userId } = body;
    if (!userId) throw new UnauthorizedException('User ID is required in body');
    return this.twoFactorAuthenticatorService.enable2FA(userId);
  }

  @Public()
  @Post('validate-2fa')
  @HttpCode(200)
  validate2FA(
    @Body('userId') userId: string,
    @Body('token') token: string,
  ): Promise<{ verified: boolean }> {
    if (!userId)
      throw new UnauthorizedException('User ID missing. Please log in again.');
    return this.twoFactorAuthenticatorService.validate2FAToken(userId, token);
  }

  @Post('transacations/validate-2fa')
  @HttpCode(200)
  transactions2Fa(
    @Body('userId') userId: string,
    @Body('token') token: string,
  ): Promise<{ verified: boolean }> {
    if (!userId)
      throw new UnauthorizedException('User ID missing. Please log in again.');
    return this.twoFactorAuthenticatorService.validate2FAToken(userId, token);
  }

  @Public()
  @Post('disable-2fa')
  @HttpCode(200)
  disable2FA(@Body('userId') userId: string): Promise<{ message: string }> {
    if (!userId)
      throw new UnauthorizedException('User ID missing. Please log in again.');
    return this.twoFactorAuthenticatorService.disable2FA(userId);
  }

  @Public()
  @Post('validate-2fa-onlogin')
  @HttpCode(200)
  async validate2FAFinal(
    @Body('token') token: string,
    @Body('tempToken') tempToken: string,
    @Request() req: REQ,
  ): Promise<any> {
    if (!token || !tempToken) {
      throw new UnauthorizedException('Token and tempToken are required');
    }

    return this.twoFactorAuthenticatorService.validate2FATokenSubsequently(
      token,
      tempToken,
      req,
    );
  }

  // Deactivate the currently authenticated user
  @UseGuards(JwtAuthGuard)
  @Patch('deactivate')
  async deactivateAccount(@Req() req) {
    return this.authHelperEmailOtpService.deactivateAccount(req.user.id);
  }

  // Permanently delete the currently authenticated user
  @UseGuards(JwtAuthGuard)
  @Delete('delete')
  async deleteAccount(@Req() req) {
    return this.authHelperEmailOtpService.deleteAccount(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('revoke-all-sessions')
  @HttpCode(200)
  async revokeAllSessions(@Req() req) {
    return this.authService.revokeAllSessions(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  async getUserSessions(@Req() req) {
    return this.authService.getUserSessions(req.user.id);
  }

  @Post('wbtc-balance')
  async getTokenBalance(
    @Body() body: { tokenAddress: string; userAddress: string },
  ) {
    const { tokenAddress, userAddress } = body;

    if (!tokenAddress || !userAddress) {
      throw new BadRequestException(
        'Both tokenAddress and userAddress are required',
      );
    }

    const balance = await this.lightningStarknetSwapService.getTokenBalance(
      tokenAddress,
      userAddress,
    );

    return {
      success: true,
      data: balance,
    };
  }

  @Post('deposit')
  async deposit(@Req() req, @Body() body: { amount: number }) {
    const { amount } = body;

    if (!amount || amount <= 0) {
      throw new BadRequestException('Invalid deposit amount');
    }

    const userId = req.user.id;
    const result = await this.lightningStarknetSwapService.depositToPortfolio(
      userId,
      BigInt(amount),
    );

    return {
      success: true,
      data: result,
    };
  }

  @Get('vault/balance')
  async getBalance(@Req() req) {
    const userId = req.user?.id;
    if (!userId) throw new Error('User ID not found');
    const walletBalanceBigInt =
      await this.lightningStarknetSwapService.getPortfolioBalance(userId);
    const walletBalance = walletBalanceBigInt.toString();
    return { success: true, walletBalance };
  }

  @Get('vault/staked/balance')
  async getStakedBalance(@Req() req) {
    const userId = req.user?.id;
    if (!userId) throw new Error('User ID not found');

    const stakedBalanceBigInt =
      await this.lightningStarknetSwapService.getStakedBalance(userId);

    const stakedBalance = stakedBalanceBigInt.toString();

    return { success: true, stakedBalance };
  }

  @Post('vault/stake')
  async stake(@Req() req) {
    const userId = req.user?.id;
    if (!userId) throw new Error('User ID not found');

    const { amount } = req.body;
    if (!amount) throw new Error('Amount is required');

    const result = await this.lightningStarknetSwapService.stakeInVault(
      userId,
      BigInt(amount),
    );
    return result;
  }

  @Post('vault/unstake')
  async unstake(@Req() req, @Body() body: { amount: number }) {
    const userId = req.user?.id;
    if (!userId) throw new BadRequestException('User ID not found');

    const { amount } = body;
    if (!amount || amount <= 0) {
      throw new BadRequestException('Invalid unstake amount');
    }

    const result = await this.lightningStarknetSwapService.unstakeFromVault(
      userId,
      BigInt(amount),
    );

    return {
      success: true,
      data: result,
    };
  }

  @Post('vault/withdraw')
  async withdraw(@Req() req, @Body() body: { amount: number }) {
    const userId = req.user?.id;
    if (!userId) throw new BadRequestException('User ID not found');

    const { amount } = body;
    if (!amount || amount <= 0) {
      throw new BadRequestException('Invalid withdraw amount');
    }

    const result = await this.lightningStarknetSwapService.withdrawFromVault(
      userId,
      BigInt(amount),
    );

    return {
      success: true,
      data: result,
    };
  }

  /**
   * Starknet → Lightning (user withdraws)
   * User provides a BOLT11 Lightning invoice
   * The backend executes the swap on Starknet
   */
  @Post('starknet-to-lightning')
  async swapToLightning(@Body() body: { bolt11: string }) {
    const { bolt11 } = body;
    if (!bolt11 || !bolt11.startsWith('ln')) {
      throw new BadRequestException('Invalid or missing BOLT11 invoice');
    }

    try {
      const result =
        await this.lightningStarknetSwapService.swapToLightning(bolt11);

      if (result.status === 'FAILED') {
        return {
          success: false,
          message: 'Swap failed. Refund processed.',
        };
      }

      return {
        success: true,
        message: 'Swap completed successfully',
        data: result,
      };
    } catch (error) {
      console.error('Swap to Lightning failed:', error);
      throw new BadRequestException(
        error.message || 'Failed to complete Starknet → Lightning swap',
      );
    }
  }

  @Public()
  @Post('decode-invoice')
  async decodeInvoice(@Body('invoice') invoice: string) {
    if (!invoice || !invoice.startsWith('ln')) {
      throw new BadRequestException('Invalid or missing BOLT11 invoice');
    }

    try {
      const decoded = this.lightningStarknetSwapService.decodeInvoice(invoice);
      return {
        success: true,
        data: decoded,
      };
    } catch (error) {
      console.error('Failed to decode invoice:', error);
      throw new BadRequestException(
        error.message || 'Failed to decode invoice',
      );
    }
  }

  // jwks endpoint
  @Public()
  @Get('jwks.json')
  getJwks(): JwksResponse {
    try {
      return this.jwksUtilService.generateJwks();
    } catch (error) {
      throw new Error(`JWKS endpoint error: ${error.message}`);
    }
  }

  // Optional: Endpoint to get specific key by ID
  @Public()
  @Get('jwks/:kid.json')
  getJwksByKid(): JwksResponse {
    return this.jwksUtilService.generateJwks();
  }

  // check if user has a wallet already endpoint
  @Get('has-wallet')
  async hasWallet(@Req() req) {
    const userId = req.user.id;
    const hasWallet = await this.authService.userHasWallet(userId);
    return { hasWallet };
  }

  @Post('lightning-to-starknet')
  async create(@Req() req, @Body() body: { sats: number }) {
    if (!body.sats || body.sats <= 0) {
      throw new Error('Invalid sats amount provided');
    }
    const userId = req.user.id;
    return this.lightningStarknetSwapService.createSwap(
      userId,
      BigInt(body.sats),
    );
  }

  @Public()
  @Get(':id/status')
  async status(@Param('id') id: string) {
    return this.lightningStarknetSwapService.getSwapStatus(id);
  }
}
