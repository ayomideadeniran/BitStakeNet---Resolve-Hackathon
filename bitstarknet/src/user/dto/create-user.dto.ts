import {
  IsBoolean,
  IsEmail,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
  IsOptional,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone: string;

  @IsString()
  @IsStrongPassword()
  @MinLength(8, { message: 'Password must not be less than 8 characters' })
  @MaxLength(32, {
    message: 'Password must not be more than 32 characters',
  })
  password: string;

  @IsString()
  @IsOptional()
  bio: string;

  @IsString()
  @IsOptional()
  profile_pic_url: string;

  @IsBoolean()
  is_verified: boolean = false;
}
