import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';
import { Transform } from 'class-transformer';
import { normalizeEmail } from '@/common/utils/email-normalization.util';

export class ResetPasswordDto {
  @ApiProperty()
  @Transform(({ value }): unknown =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;
}
