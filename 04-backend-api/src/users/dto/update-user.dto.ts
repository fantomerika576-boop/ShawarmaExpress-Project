import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Аліна Петренко' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}
