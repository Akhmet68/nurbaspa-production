# NurBaspa Production Site v3

Рабочая версия сайта NurBaspa: премиальный дизайн под логотип, онлайн-заказ, загрузка файлов, калькулятор цены, админ-панель заявок, редактирование каталога, SEO-страницы, RU/KZ и плавный motion UI.

## Быстрый запуск

```bash
npm start
```

Откройте:

- сайт: http://localhost:4173
- админка: http://localhost:4173/admin

Admin token по умолчанию:

```text
nurbaspa-admin-2026
```

Для продакшена задайте свой токен:

```bash
ADMIN_TOKEN="strong-token" PORT=4173 npm start
```

## Что работает

- Онлайн-заказ через форму.
- Загрузка до 5 файлов по 15 МБ каждый.
- Сохранение заявок в `server/data/orders.json`.
- Сохранение файлов в `server/data/uploads`.
- Админ-панель со статусами: новый, в работе, готов, выдан, отменён.
- Редактирование услуг, цен, филиалов и отзывов через JSON-каталог.
- WhatsApp-переход с готовым текстом заказа.
- Калькулятор стоимости.
- RU/KZ переключатель языка.
- SEO: `robots.txt`, `sitemap.xml`, Schema.org LocalBusiness, Open Graph, ЧПУ-страницы услуг.
- Premium motion UI: плавный скролл, reveal-анимации, hover tilt, ripple, parallax hero, animated counters, sticky mobile CTA.

## Команды

```bash
npm run build      # компиляция TypeScript в public/assets
npm run typecheck  # проверка типов
npm start          # запуск сайта и API
```

## Архитектура

```text
public/             статические страницы и ассеты
src/                TypeScript-код фронтенда, админки и motion UI
server/             Node.js API
server/data/        заявки, каталог и загруженные файлы
```

## Перед реальным доменом

1. Замените `https://nurbaspa.kz` в canonical/sitemap на настоящий домен.
2. Проверьте реальный телефон и Instagram.
3. Уточните реальные цены по услугам.
4. Поставьте сильный `ADMIN_TOKEN`.
5. Для больших файлов лучше подключить S3/Supabase Storage.
6. Подключите HTTPS и регулярный backup `server/data`.

## Проверка производительности

- Lighthouse: Performance / Accessibility / SEO / Best Practices.
- Chrome DevTools Performance: следить за long tasks больше 50 ms.
- Network: первый экран без тяжёлой карты.
- Mobile throttling: проверить форму, меню, sticky CTA и калькулятор.
- CPU throttling 4x: анимации должны идти через transform/opacity.
