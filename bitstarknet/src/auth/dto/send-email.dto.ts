import { IsString, IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

export class SendEmailDto {
  @IsString()
  @IsNotEmpty({ message: 'Email subject is required.' })
  subject: string;

  @IsEmail({}, { message: 'Recipient email address is invalid.' })
  @IsNotEmpty({ message: 'Recipient email address is required.' })
  recipient: string;

  @IsString()
  @IsNotEmpty({ message: 'HTML content is required.' })
  html: string;

  @IsString()
  @IsOptional()
  text?: string;

  @IsEmail({}, { message: 'Sender email address is invalid.' })
  @IsOptional()
  sender?: string;
}
