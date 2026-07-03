import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LoyaltyService {
  constructor(private prisma: PrismaService) {}

  /**
   * MVP: только чтение баланса баллов (создан как заглушка при первом заказе).
   * Начисление/списание баллов — вне рамок MVP, механика ещё не согласована
   * с заказчиком (см. открытый вопрос в декомпозиции функциональности).
   */
  async getBalance(userId: string) {
    const account = await this.prisma.loyaltyAccount.upsert({
      where: { userId },
      update: {},
      create: { userId, points: 0 },
    });
    return account;
  }
}
