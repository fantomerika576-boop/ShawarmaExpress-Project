import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LocationsService } from './locations.service';
import { CheckDeliveryZoneDto } from './dto/check-delivery-zone.dto';
import { CreatePointDto, UpdatePointDto } from './dto/admin-point.dto';

@ApiTags('locations')
@Controller('points')
export class LocationsController {
  constructor(private locationsService: LocationsService) {}

  @Get()
  @ApiOperation({ summary: 'Список активных точек (для выбора самовывоза)' })
  getPoints() {
    return this.locationsService.getPoints();
  }

  @Get('admin')
  @ApiOperation({ summary: '[Админ] Все точки, включая неактивные' })
  getAllForAdmin() {
    return this.locationsService.getAllPointsForAdmin();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Карточка точки' })
  getPoint(@Param('id') id: string) {
    return this.locationsService.getPointById(id);
  }

  @Post('delivery/check-zone')
  @ApiOperation({ summary: 'Проверка, попадает ли адрес (координаты) в зону доставки' })
  checkZone(@Body() dto: CheckDeliveryZoneDto) {
    return this.locationsService.checkDeliveryZone(dto.latitude, dto.longitude);
  }

  @Post()
  @ApiOperation({ summary: '[Админ] Создать точку' })
  create(@Body() dto: CreatePointDto) {
    return this.locationsService.createPoint(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[Админ] Обновить точку (в т.ч. временно отключить)' })
  update(@Param('id') id: string, @Body() dto: UpdatePointDto) {
    return this.locationsService.updatePoint(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[Админ] Удалить точку' })
  remove(@Param('id') id: string) {
    return this.locationsService.deletePoint(id);
  }
}
