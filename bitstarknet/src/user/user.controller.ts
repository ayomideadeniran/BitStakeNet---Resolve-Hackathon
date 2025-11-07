import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Req,
  UseInterceptors,
  UseGuards,
  UploadedFile,
} from '@nestjs/common';
import { UserService } from './user.service';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { UpdateUserDto } from './dto/update-user.dto';
import { SignupUserDto } from './dto/signup-user.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth/jwt-auth.guard';
import { ProfileSetupDto } from './dto/profile-setup.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';
import { ProfileUpdateDto } from './dto/profile-update.dto';
import { Public } from 'src/auth/decorators/auth-public.decorators';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(@Body() signupUserDto: SignupUserDto) {
    return this.userService.createUser(signupUserDto);
  }

  @Get()
  async findAllUsers() {
    return await this.userService.findAll();
  }

  @Get(':id')
  async findUser(@Param('id') id: string) {
    return await this.userService.findOne(id);
  }

  @Patch('profile/:id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.updateUserProfile(id, updateUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('setup-profile/:userId')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: './uploads/avatars',
        filename: (req, file, cb) => {
          const uniqueSuffix = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, uniqueSuffix);
        },
      }),
    }),
  )
  async setupProfile(
    @Param('userId') userId: string,
    @Body() profileSetupDto: ProfileSetupDto,
    @UploadedFile() avatar: Express.Multer.File,
    @Req() req: Request,
  ) {
    const avatarUrl = avatar
      ? `${req.protocol}://${req.get('host')}/avatars/${avatar.filename}`
      : undefined;

    return this.userService.setupUserProfile(
      userId,
      profileSetupDto,
      avatarUrl,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile-update/:userId')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: './uploads/avatars',
        filename: (req, file, cb) => {
          const uniqueSuffix = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, uniqueSuffix);
        },
      }),
    }),
  )
  async profileUpdate(
    @Param('userId') userId: string,
    @Body() profileUpdateDto: ProfileUpdateDto,
    @UploadedFile() avatar: Express.Multer.File,
    @Req() req: Request,
  ) {
    const currentUser = await this.userService.findOne(userId);

    let avatarUrl: string | undefined;

    if (avatar) {
      // Delete previous avatar if it exists
      if (currentUser?.profile_pic_url) {
        try {
          const urlParts = currentUser.profile_pic_url.split('/');
          const filename = urlParts.pop();

          if (filename) {
            const filePath = join(
              process.cwd(),
              'uploads',
              'avatars',
              filename,
            );
            await unlink(filePath);
          }
        } catch (error) {
          console.error('Failed to delete previous avatar:', error);
        }
      }

      avatarUrl = `${req.protocol}://${req.get('host')}/avatars/${avatar.filename}`;
    }

    return this.userService.profileUpdate(userId, profileUpdateDto, avatarUrl);
  }
}
