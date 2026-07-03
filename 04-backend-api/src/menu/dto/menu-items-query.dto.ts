import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class MenuItemsQueryDto {
  @ApiPropertyOptional({ description: 'ID категории, если нужно отфильтровать каталог' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ description: 'ID точки — чтобы учесть локальный стоп-лист этой точки' })
  @IsOptional()
  @IsString()
  pointId?: string;
}
