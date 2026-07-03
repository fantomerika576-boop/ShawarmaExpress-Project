import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { LoyaltyService } from './loyalty.service';
import { CurrentUserId } from '../common/current-user.decorator';

@ApiTags('loyalty')
@ApiHeader({ name: 'x-user-id' })
@Controller('loyalty')
export class LoyaltyController {
  constructor(private loyaltyService: LoyaltyService) {}

  @Get('me')
  @ApiOperation({ summary: 'Баланс баллов лояльности (задел на будущее)' })
  getMyBalance(@CurrentUserId() userId: string) {
    return this.loyaltyService.getBalance(userId);
  }
}
