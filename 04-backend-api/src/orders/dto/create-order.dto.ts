import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FulfillmentMode, PaymentMethod } from '@prisma/client';

export class OrderLineInputDto {
  @ApiProperty({ example: 'clx1menuitem001' })
  @IsString()
  menuItemId: string;

  @ApiProperty({ example: 'M', description: 'Выбранный размер (label из SizeOption)' })
  @IsString()
  sizeLabel: string;

  @ApiPropertyOptional({ type: [String], description: 'Названия выбранных добавок' })
  @IsOptional()
  @IsArray()
  addonNames?: string[];

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ enum: FulfillmentMode })
  @IsEnum(FulfillmentMode)
  mode: FulfillmentMode;

  @ApiPropertyOptional({ description: 'Обязательно для mode=PICKUP' })
  @IsOptional()
  @IsString()
  pointId?: string;

  @ApiPropertyOptional({ description: 'Обязательно для mode=DELIVERY' })
  @IsOptional()
  @IsString()
  deliveryAddress?: string;

  @ApiProperty({ example: 'Аліна Петренко' })
  @IsString()
  @IsNotEmpty({ message: "Вкажіть ім'я" })
  contactName: string;

  @ApiProperty({ example: '+380671234567' })
  @IsString()
  @IsNotEmpty({ message: 'Вкажіть номер телефону' })
  contactPhone: string;

  @ApiProperty({ enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiProperty({ type: [OrderLineInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderLineInputDto)
  lines: OrderLineInputDto[];
}
