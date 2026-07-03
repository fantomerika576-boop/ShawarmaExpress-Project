import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CurrentUserId } from '../common/current-user.decorator';
import { OrderStatus } from '@prisma/client';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ApiHeader({ name: 'x-user-id', required: false })
  @ApiOperation({ summary: 'Оформить заказ (гостевой чекаут возможен без x-user-id)' })
  create(@CurrentUserId() userId: string | undefined, @Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(userId, dto);
  }

  @Get('me')
  @ApiHeader({ name: 'x-user-id' })
  @ApiOperation({ summary: 'История заказов текущего пользователя' })
  getMyHistory(@CurrentUserId() userId: string) {
    return this.ordersService.getHistoryForUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Заказ по ID (для экрана статуса)' })
  getOne(@Param('id') id: string) {
    return this.ordersService.getById(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Смена статуса заказа (используется персоналом/админ-панелью)' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, dto.status);
  }

  @Get()
  @ApiOperation({ summary: 'Список заказов для админ-панели, с фильтрами' })
  getAll(@Query('pointId') pointId?: string, @Query('status') status?: OrderStatus) {
    return this.ordersService.getAllForAdmin(pointId, status);
  }
}
