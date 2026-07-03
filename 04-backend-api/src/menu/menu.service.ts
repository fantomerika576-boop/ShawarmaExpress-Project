import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  async getCategories() {
    return this.prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  /**
   * Возвращает позиции меню. Если передан pointId — дополнительно помечает
   * isOutOfStock=true для позиций, которые в стоп-листе именно этой точки
   * (при отсутствии pointId учитывается только глобальный флаг isActive).
   */
  async getMenuItems(categoryId?: string, pointId?: string) {
    const items = await this.prisma.menuItem.findMany({
      where: {
        isActive: true,
        ...(categoryId ? { categoryId } : {}),
      },
      include: {
        sizes: { orderBy: { sortOrder: 'asc' } },
        addons: { orderBy: { sortOrder: 'asc' } },
        stopLists: pointId ? { where: { pointId } } : false,
      },
      orderBy: { name: 'asc' },
    });

    return items.map((item) => ({
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      imageUrl: item.imageUrl,
      sizes: item.sizes,
      addons: item.addons,
      isOutOfStock: pointId ? item.stopLists.length > 0 : false,
    }));
  }

  async getMenuItemById(id: string) {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: { sizes: true, addons: true },
    });
    if (!item) throw new NotFoundException('Позицію меню не знайдено');
    return item;
  }

  // ==================== АДМІН-ПАНЕЛЬ ====================

  /** Для админки — все позиции (включая неактивные), со стоп-листом по всем точкам. */
  async getMenuItemsForAdmin(categoryId?: string) {
    return this.prisma.menuItem.findMany({
      where: categoryId ? { categoryId } : {},
      include: {
        sizes: { orderBy: { sortOrder: 'asc' } },
        addons: { orderBy: { sortOrder: 'asc' } },
        stopLists: { include: { point: true } },
      },
      orderBy: [{ categoryId: 'asc' }, { name: 'asc' }],
    });
  }

  async createCategory(name: string, sortOrder = 0) {
    return this.prisma.category.create({ data: { name, sortOrder } });
  }

  async updateCategory(id: string, data: { name?: string; sortOrder?: number }) {
    await this.assertCategoryExists(id);
    return this.prisma.category.update({ where: { id }, data });
  }

  async deleteCategory(id: string) {
    await this.assertCategoryExists(id);
    const itemsCount = await this.prisma.menuItem.count({ where: { categoryId: id } });
    if (itemsCount > 0) {
      throw new NotFoundException('Неможливо видалити категорію, поки в ній є позиції меню');
    }
    return this.prisma.category.delete({ where: { id } });
  }

  private async assertCategoryExists(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Категорію не знайдено');
  }

  /** Создание позиции меню с размерами и добавками одним запросом (форма админки целиком). */
  async createMenuItem(dto: {
    categoryId: string;
    name: string;
    description?: string;
    imageUrl?: string;
    sizes: { label: string; sublabel?: string; price: number }[];
    addons?: { name: string; price: number }[];
  }) {
    return this.prisma.menuItem.create({
      data: {
        categoryId: dto.categoryId,
        name: dto.name,
        description: dto.description ?? '',
        imageUrl: dto.imageUrl,
        sizes: { create: dto.sizes.map((s, i) => ({ ...s, sortOrder: i })) },
        addons: { create: (dto.addons ?? []).map((a, i) => ({ ...a, sortOrder: i })) },
      },
      include: { sizes: true, addons: true },
    });
  }

  /**
   * Обновление позиции. Размеры/добавки, если переданы, полностью заменяются
   * (проще и надёжнее для формы админки, чем построчный diff).
   */
  async updateMenuItem(
    id: string,
    dto: {
      categoryId?: string;
      name?: string;
      description?: string;
      imageUrl?: string;
      isActive?: boolean;
      sizes?: { label: string; sublabel?: string; price: number }[];
      addons?: { name: string; price: number }[];
    },
  ) {
    await this.getMenuItemById(id);

    if (dto.sizes) {
      await this.prisma.sizeOption.deleteMany({ where: { menuItemId: id } });
    }
    if (dto.addons) {
      await this.prisma.addon.deleteMany({ where: { menuItemId: id } });
    }

    return this.prisma.menuItem.update({
      where: { id },
      data: {
        ...(dto.categoryId ? { categoryId: dto.categoryId } : {}),
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.sizes ? { sizes: { create: dto.sizes.map((s, i) => ({ ...s, sortOrder: i })) } } : {}),
        ...(dto.addons ? { addons: { create: dto.addons.map((a, i) => ({ ...a, sortOrder: i })) } } : {}),
      },
      include: { sizes: true, addons: true },
    });
  }

  async deleteMenuItem(id: string) {
    await this.getMenuItemById(id);
    return this.prisma.menuItem.delete({ where: { id } });
  }

  async setStopList(pointId: string, menuItemId: string, stopped: boolean) {
    if (stopped) {
      return this.prisma.pointStopList.upsert({
        where: { pointId_menuItemId: { pointId, menuItemId } },
        update: {},
        create: { pointId, menuItemId },
      });
    }
    return this.prisma.pointStopList.deleteMany({ where: { pointId, menuItemId } });
  }
}
