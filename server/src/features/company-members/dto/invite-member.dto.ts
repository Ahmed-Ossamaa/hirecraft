import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsString } from 'class-validator';
import { CompanyRole } from '../domain/company-role.enum';
import { Transform } from 'class-transformer';
import { normalizeEmail } from '@/common/utils/email-normalization.util';

export class InviteMemberDto {
  @ApiProperty()
  @Transform(({ value }): unknown =>
    typeof value === 'string' ? normalizeEmail(value) : value,
  )
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  firstName!: string;

  @ApiProperty()
  @IsString()
  lastName!: string;

  @ApiProperty({ enum: CompanyRole })
  @IsEnum(CompanyRole)
  role!: CompanyRole;
}
