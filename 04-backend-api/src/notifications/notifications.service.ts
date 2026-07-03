import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationsService {
  private logger = new Logger(NotificationsService.name);

  /**
   * Заглушка отправки push-уведомления о смене статуса заказа.
   * В боевой версии — интеграция с APNs (например, через пакет apn или
   * собственный сервис push-рассылки), device token хранится в профиле User.
   */
  async notifyOrderStatusChanged(orderId: string, status: string) {
    this.logger.log(`[PUSH] Замовлення ${orderId}: статус змінено на ${status}`);
    // TODO: apnProvider.send(deviceToken, { title: 'Статус замовлення', body: ... })
  }
}
