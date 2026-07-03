import { IsString, Matches, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestOtpDto {
  @ApiProperty({ example: '+380671234567' })
  @IsString()
  @Matches(/^\+380\d{9}$/, { message: 'Телефон має бути у форматі +380XXXXXXXXX' })
  phone: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: '+380671234567' })
  @IsString()
  @Matches(/^\+380\d{9}$/)
  phone: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  @Length(4, 4)
  code: string;
}
