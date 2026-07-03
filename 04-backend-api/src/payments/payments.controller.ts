import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('webhook')
  @ApiOperation({ summary: 'Вебхук платёжного провайдера (подпись проверяется внутри сервиса)' })
  webhook(@Body() payload: { orderId: string; status: 'PAID' | 'FAILED' }) {
    return this.paymentsService.handleWebhook(payload);
  }
}
