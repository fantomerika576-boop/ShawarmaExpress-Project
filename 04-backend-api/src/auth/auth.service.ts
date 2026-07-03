import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// В памяти процесса — только для демонстрации. В боевой версии коды хранятся
// в Redis с TTL и рассылаются через SMS-провайдера (см. .env: SMS_PROVIDER_API_KEY).
const otpStore = new Map<string, { code: string; expiresAt: number }>();

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async requestOtp(phone: string) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    otpStore.set(phone, { code, expiresAt: Date.now() + 5 * 60 * 1000 });

    // TODO: интеграция с SMS-провайдером (Turbosms/Alphasms/etc)
    console.log(`[DEV] OTP для ${phone}: ${code}`);

    return { sent: true };
  }

  async verifyOtp(phone: string, code: string) {
    const entry = otpStore.get(phone);
    if (!entry || entry.code !== code || entry.expiresAt < Date.now()) {
      throw new UnauthorizedException('Невірний або прострочений код');
    }
    otpStore.delete(phone);

    const user = await this.prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });

    // TODO: подписать реальный JWT через @nestjs/jwt с JWT_SECRET из .env
    const fakeToken = `dev-token-${user.id}`;

    return { user, token: fakeToken };
  }
}
