# GazyavaKaz

Отдельное Telegram Mini App казино-демо в фирменной стилистике GazyavaStore.

## Что внутри
- Семь игровых экранов: Апгрейдер, Слоты, Кубик, Мины, Лестница, Колесо и Ракетка.
- Telegram Mini App SDK и кнопка открытия из Telegram-бота.
- Fastify-сервер, проверка Telegram initData и загрузка профиля.
- Supabase для профилей и журнала демонстрационных раундов.

## 1. Supabase
1. Создайте отдельный проект Supabase для GazyavaKaz (не используйте базу GazyavaStore).
2. Откройте SQL Editor и выполните `supabase/migration.sql`.
3. Скопируйте Project URL и Secret key проекта. Secret key храните только в Render, не вставляйте в HTML и GitHub.

## 2. Render
1. Откройте Render → New → Blueprint.
2. Подключите GitHub и выберите `gazyavaa/GazyavaKaz`.
3. Render прочитает `render.yaml` и создаст Web Service.
4. В Environment добавьте:
   - `BOT_TOKEN` — токен отдельного Telegram-бота, созданного через @BotFather.
   - `WEBAPP_URL` — HTTPS URL сервиса Render (после первого деплоя).
   - `SUPABASE_URL` — Project URL отдельного Supabase-проекта.
   - `SUPABASE_SECRET_KEY` — Secret key этого Supabase-проекта.
5. Сохраните переменные и дождитесь успешного Deploy. Проверка: `https://ВАШ-СЕРВИС.onrender.com/health`.

## 3. Telegram
1. В @BotFather создайте отдельного бота для GazyavaKaz и получите токен.
2. Добавьте токен в Render как `BOT_TOKEN`.
3. Скопируйте HTTPS адрес Render в `WEBAPP_URL` и сохраните.
4. Откройте нового бота в Telegram и отправьте `/start`. Он покажет кнопку запуска Mini App.

## Локальный запуск
```bash
npm install
BOT_TOKEN=... WEBAPP_URL=http://localhost:10000 SUPABASE_URL=... SUPABASE_SECRET_KEY=... npm start
```

## Важные ограничения
Текущие игры остаются демонстрационными: очки и исходы раундов пока рассчитываются в браузере и не являются защищённым балансом. Реальные ставки, пополнения, выводы и автоматическая передача Telegram NFT не реализованы. Не используйте клиентские результаты для денежных операций. Для NFT-подарков нужна отдельная проверенная серверная интеграция.
