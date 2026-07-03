import { IsBoolean, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePointDto {
  @ApiProperty({ example: 'Точка на Хрещатику' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'вул. Хрещатик, 22' })
  @IsString()
  address: string;

  @ApiProperty({ example: 50.4489 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 30.5238 })
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: '10:00' })
  @IsString()
  workingHoursFrom: string;

  @ApiProperty({ example: '23:00' })
  @IsString()
  workingHoursTo: string;

  @ApiPropertyOptional({ example: 6, description: 'Радиус зоны доставки в км' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  deliveryRadiusKm?: number;
}

export class UpdatePointDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() latitude?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() longitude?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() workingHoursFrom?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() workingHoursTo?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() deliveryRadiusKm?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
