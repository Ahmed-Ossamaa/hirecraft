import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { normalizeEmail } from '@/common/utils/email-normalization.util';

export class ResendVerificationDto {
  @ApiProperty({ example: 'user@example.com' })
  @Transform(({ value }): unknown =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  @IsNotEmpty()
  email!: string;
}
