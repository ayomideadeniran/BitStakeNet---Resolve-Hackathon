import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class ProfileSetupDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  bio: string;

  @IsOptional()
  @IsString()
  profilePicUrl?: string;
}
