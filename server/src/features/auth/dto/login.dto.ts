import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { normalizeEmail } from '@/common/utils/email-normalization.util';

export class LoginDto {
  @ApiProperty({ example: 'ahmed@gmail.com' })
  @Transform(({ value }): unknown =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongPass_123' })
  @IsString()
  @IsNotEmpty()
  password!: string;
}
