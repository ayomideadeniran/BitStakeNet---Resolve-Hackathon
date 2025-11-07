import { PartialType } from '@nestjs/mapped-types';
import { ProfileSetupDto } from './profile-setup.dto';

export class ProfileUpdateDto extends PartialType(ProfileSetupDto) {}
