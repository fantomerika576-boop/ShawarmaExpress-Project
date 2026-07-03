import { Module } from '@nestjs/common';
import { CategoriesController, MenuItemsController } from './menu.controller';
import { MenuService } from './menu.service';

@Module({
  controllers: [CategoriesController, MenuItemsController],
  providers: [MenuService],
  exports: [MenuService],
})
export class MenuModule {}
