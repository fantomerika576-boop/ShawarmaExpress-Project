import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { FulfillmentMode, OrderStatus } from '@prisma/client';

const DELIVERY_FEE = 39; // грн — фиксированная стоимость доставки в MVP

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Ключевой момент архитектуры: цена НИКОГДА не берётся из запроса клиента.
   * Сервер заново подтягивает актуальные цены размеров/добавок из БД и считает
   * итог сам — это защищает от подмены цены на клиенте.
   */
  async createOrder(userId: string | undefined, dto: CreateOrderDto) {
    if (dto.mode === FulfillmentMode.PICKUP && !dto.pointId) {
      throw new BadRequestException('Для самовивозу потрібно вказати точку');
    }
    if (dto.mode === FulfillmentMode.DELIVERY && !dto.deliveryAddress) {
      throw new BadRequestException('Для доставки потрібно вказати адресу');
    }

    let subtotal = 0;
    const resolvedLines: {
      menuItemId: string;
      sizeLabel: string;
      addonsSnapshot: { name: string; price: number }[];
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    for (const line of dto.lines) {
      const menuItem = await this.prisma.menuItem.findUnique({
        where: { id: line.menuItemId },
        include: { sizes: true, addons: true },
      });
      if (!menuItem || !menuItem.isActive) {
        throw new BadRequestException(`Позиція ${line.menuItemId} недоступна`);
      }

      // Если оформляем самовывоз — дополнительно проверяем стоп-лист точки
      if (dto.mode === FulfillmentMode.PICKUP && dto.pointId) {
        const stopped = await this.prisma.pointStopList.findUnique({
          where: { pointId_menuItemId: { pointId: dto.pointId, menuItemId: line.menuItemId } },
        });
        if (stopped) {
          throw new BadRequestException(`Позиція "${menuItem.name}" тимчасово недоступна на обраній точці`);
        }
      }

      const size = menuItem.sizes.find((s) => s.label === line.sizeLabel);
      if (!size) {
        throw new BadRequestException(`Розмір "${line.sizeLabel}" недоступний для "${menuItem.name}"`);
      }

      const selectedAddons = menuItem.addons.filter((a) => (line.addonNames ?? []).includes(a.name));
      const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
      const unitPrice = size.price + addonsTotal;
      const totalPrice = unitPrice * line.quantity;

      subtotal += totalPrice;
      resolvedLines.push({
        menuItemId: menuItem.id,
        sizeLabel: size.label,
        addonsSnapshot: selectedAddons.map((a) => ({ name: a.name, price: a.price })),
        quantity: line.quantity,
        unitPrice,
        totalPrice,
      });
    }

    const deliveryFee = dto.mode === FulfillmentMode.DELIVERY ? DELIVERY_FEE : 0;
    const total = subtotal + deliveryFee;

    const orderNumber = String(Date.now()).slice(-6); // упрощённая генерация, заменить на секвенцию в проде

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId,
        mode: dto.mode,
        pointId: dto.pointId,
        deliveryAddress: dto.deliveryAddress,
        contactName: dto.contactName,
        contactPhone: dto.contactPhone,
        paymentMethod: dto.paymentMethod,
        paymentStatus: dto.paymentMethod === 'CASH' ? 'NOT_REQUIRED' : 'PENDING',
        subtotal,
        deliveryFee,
        total,
        lines: {
          create: resolvedLines.map((l) => ({
            menuItemId: l.menuItemId,
            sizeLabel: l.sizeLabel,
            addonsSnapshot: l.addonsSnapshot,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            totalPrice: l.totalPrice,
          })),
        },
      },
      include: { lines: true, point: true },
    });

    // TODO: если paymentMethod !== CASH — тут инициируется платёжная сессия
    // через Payment Service и клиенту возвращается ссылка/токен для оплаты.

    return order;
  }

  async getById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { lines: { include: { menuItem: true } }, point: true },
    });
    if (!order) throw new NotFoundException('Замовлення не знайдено');
    return order;
  }

  async getHistoryForUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { lines: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** Смена статуса — вызывается персоналом точки из админ-панели. */
  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.prisma.order.update({ where: { id }, data: { status } });
    // TODO: после сохранения статуса — отправка push через Notification Service
    return order;
  }

  async getAllForAdmin(pointId?: string, status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: { ...(pointId ? { pointId } : {}), ...(status ? { status } : {}) },
      include: { lines: true, point: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
