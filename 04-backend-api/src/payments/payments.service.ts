import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  private logger = new Logger(PaymentsService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Обработка вебхука от платёжного провайдера (например, после Apple Pay /
   * оплаты картой). В реальной интеграции здесь: проверка подписи вебхука
   * через PAYMENT_PROVIDER_WEBHOOK_SECRET, сверка суммы, идемпотентность.
   */
  async handleWebhook(payload: { orderId: string; status: 'PAID' | 'FAILED' }) {
    this.logger.log(`Webhook: заказ ${payload.orderId} → ${payload.status}`);

    await this.prisma.order.update({
      where: { id: payload.orderId },
      data: { paymentStatus: payload.status },
    });

    // TODO: при status=PAID — перевести заказ в статус ACCEPTED (если ожидал оплаты)
    // и отправить событие в Notification Service.

    return { received: true };
  }
}
