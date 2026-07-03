import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MenuService } from './menu.service';
import { MenuItemsQueryDto } from './dto/menu-items-query.dto';
import { CreateCategoryDto, UpdateCategoryDto, CreateMenuItemDto, UpdateMenuItemDto } from './dto/admin-menu.dto';

// ПРИМЕЧАНИЕ: эндпоинты POST/PATCH/DELETE в этом файле предназначены для
// админ-панели персонала. В боевой версии должны быть закрыты guard'ом
// с ролью staff/admin (см. TODO в OrdersController — та же задача).

@ApiTags('menu')
@Controller('categories')
export class CategoriesController {
  constructor(private menuService: MenuService) {}

  @Get()
  @ApiOperation({ summary: 'Список категорий меню' })
  getCategories() {
    return this.menuService.getCategories();
  }

  @Post()
  @ApiOperation({ summary: '[Админ] Создать категорию' })
  create(@Body() dto: CreateCategoryDto) {
    return this.menuService.createCategory(dto.name, dto.sortOrder);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[Админ] Обновить категорию' })
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.menuService.updateCategory(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[Админ] Удалить категорию (только если в ней нет позиций)' })
  remove(@Param('id') id: string) {
    return this.menuService.deleteCategory(id);
  }
}

@ApiTags('menu')
@Controller('menu-items')
export class MenuItemsController {
  constructor(private menuService: MenuService) {}

  @Get()
  @ApiOperation({ summary: 'Каталог позиций (с фильтром по категории и точке)' })
  getItems(@Query() query: MenuItemsQueryDto) {
    return this.menuService.getMenuItems(query.categoryId, query.pointId);
  }

  @Get('admin')
  @ApiOperation({ summary: '[Админ] Все позиции, включая неактивные, со стоп-листом по всем точкам' })
  getItemsForAdmin(@Query('categoryId') categoryId?: string) {
    return this.menuService.getMenuItemsForAdmin(categoryId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Карточка одной позиции меню (для bottom sheet)' })
  getItem(@Param('id') id: string) {
    return this.menuService.getMenuItemById(id);
  }

  @Post()
  @ApiOperation({ summary: '[Админ] Создать позицию меню (с размерами и добавками)' })
  create(@Body() dto: CreateMenuItemDto) {
    return this.menuService.createMenuItem(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '[Админ] Обновить позицию (размеры/добавки, если переданы — полностью заменяются)' })
  update(@Param('id') id: string, @Body() dto: UpdateMenuItemDto) {
    return this.menuService.updateMenuItem(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[Админ] Удалить позицию меню' })
  remove(@Param('id') id: string) {
    return this.menuService.deleteMenuItem(id);
  }

  @Patch(':id/active')
  @ApiOperation({ summary: '[Админ] Быстрое включение/выключение позиции глобально' })
  setActive(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.menuService.updateMenuItem(id, { isActive });
  }

  @Post(':id/stop-list/:pointId')
  @ApiOperation({ summary: '[Админ] Добавить позицию в стоп-лист конкретной точки' })
  addToStopList(@Param('id') id: string, @Param('pointId') pointId: string) {
    return this.menuService.setStopList(pointId, id, true);
  }

  @Delete(':id/stop-list/:pointId')
  @ApiOperation({ summary: '[Админ] Убрать позицию из стоп-листа конкретной точки' })
  removeFromStopList(@Param('id') id: string, @Param('pointId') pointId: string) {
    return this.menuService.setStopList(pointId, id, false);
  }
}
