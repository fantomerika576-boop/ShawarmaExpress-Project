# Shawarma Express — Backend API

NestJS + PostgreSQL (Prisma). Реализует Menu Service, Location Service,
Order Service и заглушки Auth/Users/Payments/Loyalty/Notifications — по
архитектуре из `01-docs`.

## Стек

- **NestJS** (TypeScript) — модульная структура, DI, валидация через `class-validator`
- **PostgreSQL + Prisma ORM** — схема в `prisma/schema.prisma`
- **Swagger** — автогенерируемая документация на `/api/docs`

## Структура

```
prisma/
  schema.prisma     — модели БД (меню, точки, заказы, пользователи, лояльность)
  seed.ts           — тестовые данные (часть меню + 3 точки, синхронно с iOS/прототипом)
src/
  main.ts           — точка входа, Swagger, глобальная валидация
  app.module.ts      — сборка всех модулей
  prisma/            — обёртка над Prisma Client
  menu/              — каталог: категории, позиции, размеры, добавки
  locations/         — точки + проверка зоны доставки (радиус от точки)
  auth/              — авторизация по SMS-коду (OTP) — заглушка отправки SMS
  users/             — профиль пользователя
  orders/            — оформление заказа с серверным пересчётом цены, статусы
  payments/          — вебхук платёжного провайдера (заглушка)
  loyalty/           — баланс баллов (задел на будущее, без механики начисления)
  notifications/     — заглушка push-уведомлений (APNs)
docs/
  API.md             — справочник эндпоинтов с примерами запросов
```

## Запуск локально

```bash
# 1. Установить зависимости
npm install

# 2. Поднять PostgreSQL (проще всего через Docker)
docker run --name shawarma-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=shawarma_express -p 5432:5432 -d postgres:16

# 3. Скопировать .env
cp .env.example .env

# 4. Применить миграции и сгенерировать Prisma Client
npm run prisma:migrate
npm run prisma:generate

# 5. Наполнить тестовыми данными
npm run prisma:seed

# 6. Запустить сервер в режиме разработки
npm run start:dev
```

После запуска:
- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/docs`

## Ключевые архитектурные решения

- **Цена всегда считается на сервере.** Клиент присылает только `menuItemId`,
  выбранный размер и добавки — `OrdersService.createOrder` заново подтягивает
  актуальные цены из БД. Это защищает от подмены суммы на клиенте (см. пункт
  в разделе «Оплата» исходного архитектурного обсуждения).
- **Стоп-лист — per-точка.** Общий флаг `MenuItem.isActive` отключает позицию
  везде, а `PointStopList` — только на конкретной точке (например, кончилась
  говядина именно тут).
- **Зона доставки — MVP через радиус.** `LocationsService.checkDeliveryZone`
  считает расстояние по формуле гаверсинуса от ближайшей точки. Если
  понадобятся полигоны на карте — меняется только внутренняя реализация,
  контракт эндпоинта `POST /points/delivery/check-zone` остаётся тем же.
- **Авторизация упрощена под MVP-прототип.** Сейчас `x-user-id` передаётся
  напрямую после `verify-otp`, без подписанного JWT — это осознанное упрощение
  для скорости разработки скелета. Перед продакшеном заменить на
  `@nestjs/jwt` + `JwtAuthGuard` (задача отмечена `TODO` в `auth.service.ts`).

## Что нужно доделать перед продакшеном

- Полноценный JWT вместо заголовка `x-user-id`
- Реальная интеграция SMS-провайдера (`auth.service.ts`)
- Реальная интеграция платёжного провайдера + подпись вебхуков (`payments.service.ts`)
- Push через APNs (`notifications.service.ts`)
- Роли/доступы для админ-панели (сейчас `GET/PATCH /orders` не защищены — нужен guard для персонала)
- Пагинация для `GET /menu-items` и `GET /orders` при росте каталога/истории
- Полная механика лояльности (начисление/списание баллов) — после согласования с заказчиком
