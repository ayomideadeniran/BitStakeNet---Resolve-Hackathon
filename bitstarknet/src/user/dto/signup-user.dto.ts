import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsBoolean,
} from 'class-validator';

export class SignupUserDto {
  @IsEmail()
  @MaxLength(255)
  email: string;

  @IsString()
  @MaxLength(255)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/, {
    message:
      'Password too weak. It must be at least 8 characters long and include uppercase, lowercase, number, and symbol.',
  })
  password: string;

  @IsString()
  @MinLength(6)
  @MaxLength(255)
  username: string;

  @IsBoolean()
  is_verified: boolean = false;
}
