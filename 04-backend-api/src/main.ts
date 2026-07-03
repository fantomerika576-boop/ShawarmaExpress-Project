import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Общая валидация DTO на входе во все контроллеры
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors();
  app.setGlobalPrefix('api/v1');

  // Swagger-документация — доступна на /api/docs после запуска
  const config = new DocumentBuilder()
    .setTitle('Shawarma Express API')
    .setDescription('Backend для мобильного приложения (каталог, заказы, точки, пользователи)')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Shawarma Express API запущен на http://localhost:${port}/api/v1`);
  console.log(`Swagger-документация: http://localhost:${port}/api/docs`);
}
bootstrap();
