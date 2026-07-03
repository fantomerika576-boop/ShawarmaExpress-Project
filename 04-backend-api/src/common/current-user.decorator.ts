import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * MVP-заглушка: userId передаётся заголовком x-user-id после verify-otp.
 * В боевой версии заменяется на JwtAuthGuard + извлечение sub из токена.
 */
export const CurrentUserId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const request = ctx.switchToHttp().getRequest();
  return request.headers['x-user-id'];
});
