import { IsEmail, IsString } from 'class-validator';

export class GoogleUserDto {
  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  name: string;

  @IsString()
  password: string;
}
