import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Шаурма' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class SizeOptionInputDto {
  @ApiProperty({ example: 'M' })
  @IsString()
  label: string;

  @ApiPropertyOptional({ example: '30 см' })
  @IsOptional()
  @IsString()
  sublabel?: string;

  @ApiProperty({ example: 129 })
  @IsNumber()
  @Min(0)
  price: number;
}

export class AddonInputDto {
  @ApiProperty({ example: "Додаткове м'ясо" })
  @IsString()
  name: string;

  @ApiProperty({ example: 35 })
  @IsNumber()
  @Min(0)
  price: number;
}

export class CreateMenuItemDto {
  @ApiProperty()
  @IsString()
  categoryId: string;

  @ApiProperty({ example: 'Шаурма Класична' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ type: [SizeOptionInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SizeOptionInputDto)
  sizes: SizeOptionInputDto[];

  @ApiPropertyOptional({ type: [AddonInputDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddonInputDto)
  addons?: AddonInputDto[];
}

export class UpdateMenuItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ type: [SizeOptionInputDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SizeOptionInputDto)
  sizes?: SizeOptionInputDto[];

  @ApiPropertyOptional({ type: [AddonInputDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddonInputDto)
  addons?: AddonInputDto[];
}
