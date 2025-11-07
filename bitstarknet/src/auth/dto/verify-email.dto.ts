import {
  IsString,
  IsNotEmpty,
  IsUUID,
  IsStrongPassword,
  MinLength,
  MaxLength,
} from 'class-validator';

export class VerifyEmailDto {
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class ResetPasswordDto {
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @IsString()
  @IsNotEmpty()
  otp: string;

  @IsString()
  @IsStrongPassword()
  @MinLength(8, { message: 'Password must not be less than 8 characters' })
  @MaxLength(32, {
    message: 'Password must not be more than 32 characters',
  })
  newPassword: string;
}
