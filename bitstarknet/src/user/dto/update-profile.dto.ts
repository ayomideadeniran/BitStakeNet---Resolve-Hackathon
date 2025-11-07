import { IsOptional, IsString, MaxLength, IsUrl } from 'class-validator';

class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsUrl()
  profile_pic_url?: string;
}
