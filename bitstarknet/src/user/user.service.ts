import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { hash } from 'argon2';
import { UpdateUserDto } from './dto/update-user.dto';
import { SignupUserDto } from './dto/signup-user.dto';
import { ProfileSetupDto } from './dto/profile-setup.dto';
import { ProfileUpdateDto } from './dto/profile-update.dto';

@Injectable()
export class UserService {
  constructor(private readonly prismaService: PrismaService) {}

  async createUser(signupUserDto: SignupUserDto) {
    const { password, ...user } = signupUserDto;
    const hashedPassword = await hash(password);
    return await this.prismaService.users.create({
      data: {
        password: hashedPassword,
        ...user,
      },
    });
  }

  async findByEmail(email: string) {
    return await this.prismaService.users.findUnique({
      where: {
        email,
      },
    });
  }

  async findByEmailOrUsername(identifier: string) {
    return await this.prismaService.users.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });
  }

  async findOne(userId: string) {
    return await this.prismaService.users.findUnique({
      where: {
        user_id: userId,
      },
    });
  }

  async updateHashedRefreshToken(
    userId: string,
    hashedRefreshToken: string | null,
  ) {
    return await this.prismaService.users.update({
      where: {
        user_id: userId,
      },
      data: {
        hashed_refresh_token: hashedRefreshToken,
      },
    });
  }

  async findAll() {
    return await this.prismaService.users.findMany();
  }

  async updateUserProfile(id: string, data: UpdateUserDto) {
    const user = await this.findOne(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updated = await this.prismaService.users.update({
      where: { user_id: id },
      data,
    });

    return updated;
  }

  isProfileComplete(user: any): boolean {
    return (
      !!user.profile_pic_url &&
      !!user.bio &&
      !!user.city &&
      !!user.preferred_state &&
      !!user.phone
    );
  }

  async setupUserProfile(
    userId: string,
    profile: ProfileSetupDto,
    avatarUrl?: string,
  ) {
    const user = await this.findOne(userId);
    if (!user) throw new NotFoundException('User not found');

    return this.prismaService.users.update({
      where: { user_id: userId },
      data: {
        bio: profile.bio,
        profile_pic_url: avatarUrl,
        updated_at: new Date(),
      },
    });
  }

  async profileUpdate(
    userId: string,
    profile: ProfileUpdateDto,
    avatarUrl?: string,
  ) {
    const user = await this.findOne(userId);
    if (!user) throw new NotFoundException('User not found');

    const updateData: any = {
      updated_at: new Date(),
    };

    if (profile.bio !== undefined) updateData.bio = profile.bio;

    if (avatarUrl !== undefined) updateData.profile_pic_url = avatarUrl;

    return this.prismaService.users.update({
      where: { user_id: userId },
      data: updateData,
    });
  }
}
