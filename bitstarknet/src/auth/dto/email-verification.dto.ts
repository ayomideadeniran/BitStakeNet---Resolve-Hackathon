import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class GenerateEmailDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  user_id: string;
}

export class GeneratePasswordResetEmailDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
