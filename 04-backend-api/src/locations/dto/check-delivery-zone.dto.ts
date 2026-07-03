import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckDeliveryZoneDto {
  @ApiProperty({ example: 50.4501 })
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 30.5234 })
  @IsNumber()
  longitude: number;
}
