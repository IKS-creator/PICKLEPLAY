# PicklePlay.ru

Первая русскоязычная платформа для пиклбола в России.  
Корты на карте · Открытые игры · Запись в один клик.

**Стек:** Next.js 14 App Router · Supabase · Tailwind CSS · Framer Motion · Yandex Maps API

---

## Быстрый старт (локальная разработка)

```bash
# 1. Зависимости
npm install

# 2. Переменные окружения
cp .env.example .env.local
# Заполни .env.local (см. раздел ниже)

# 3. Dev-сервер
npm run dev
# → http://localhost:3000
```

---

## Переменные окружения

| Ключ | Где взять | Обязателен |
|------|-----------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API | ✅ |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Supabase Dashboard → Project Settings → API → anon/public | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Project Settings → API → service_role | ✅ |
| `NEXT_PUBLIC_YANDEX_MAPS_API_KEY` | [developer.tech.yandex.ru](https://developer.tech.yandex.ru) | ✅ |
| `NEXT_PUBLIC_SITE_URL` | URL деплоя (для sitemap) | рекомендован |

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY` — секретный ключ, **никогда не добавляй его в `NEXT_PUBLIC_`**.  
> Используется только в Server Actions для write-операций (обход RLS при кастомной auth).

---

## База данных (Supabase)

Применяй миграции **по порядку** через Supabase Dashboard → SQL Editor:

```
supabase/migrations/001-initial-schema-cities-profiles-courts-games-participants.sql
supabase/migrations/002-rls-policies-all-tables-public-read-auth-write.sql
supabase/migrations/003-triggers-handle-new-user-updated-at-game-players-count.sql
supabase/migrations/004-indexes-city-lat-lng-status-scheduled-performance.sql
```

Тестовые данные (города + корты):
```
supabase/seed-cities-and-courts-moscow-spb-krasnodar-kazan-ekb-nsk.sql
```

### Edge Function (запись на игру)

```bash
# Установи Supabase CLI
npm install -g supabase

# Деплой функции
supabase functions deploy join-game --project-ref <project-ref>
```

> Edge Function `join-game` — атомарная запись через advisory lock.  
> Резервная логика: Server Action `joinGameAction` работает без Edge Function.

---

## Деплой на VPS (timeweb.cloud)

Сборка использует `output: "standalone"` — минимальный Node.js-сервер без лишних `node_modules`.

### 1. Первичная настройка сервера (один раз)

```bash
# Подключись к серверу
ssh root@<IP_СЕРВЕРА>

# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# PM2 (процесс-менеджер)
npm install -g pm2

# Nginx
apt install -y nginx

# Certbot (SSL)
apt install -y certbot python3-certbot-nginx

# Директория приложения
mkdir -p /var/www/pickleplay /var/log/pickleplay
```

### 2. Загрузка кода на сервер

```bash
# Вариант A — git clone
cd /var/www/pickleplay
git clone https://github.com/<your-repo>/pickleplay-ru .

# Вариант B — rsync с локальной машины
rsync -avz --exclude='.next' --exclude='node_modules' \
  ./ root@<IP>:/var/www/pickleplay/
```

### 3. Переменные окружения на сервере

```bash
# На сервере создай файл окружения
nano /var/www/pickleplay/.env.production

# Содержимое:
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_YANDEX_MAPS_API_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
NEXT_PUBLIC_SITE_URL=https://pickleplay.ru
NODE_ENV=production
```

### 4. Сборка и запуск

```bash
cd /var/www/pickleplay

# Установка зависимостей и сборка
npm ci --omit=dev
npm run build

# Копирование статики в standalone
cp -r .next/static  .next/standalone/.next/static
cp -r public        .next/standalone/public

# Запуск через PM2
pm2 start pm2-ecosystem-production-config.cjs
pm2 save
pm2 startup  # автозапуск после перезагрузки сервера
```

### 5. Nginx + SSL

```bash
# Скопируй конфиг
cp /var/www/pickleplay/nginx-pickleplay-ru-site-config.conf \
   /etc/nginx/sites-available/pickleplay.ru

ln -s /etc/nginx/sites-available/pickleplay.ru \
      /etc/nginx/sites-enabled/

# Проверка и перезапуск Nginx
nginx -t && systemctl reload nginx

# SSL сертификат (Let's Encrypt)
certbot --nginx -d pickleplay.ru -d www.pickleplay.ru
```

### 6. DNS у регистратора домена

```
A     @    <IP_СЕРВЕРА>
A     www  <IP_СЕРВЕРА>
```

### 7. Обновление (после изменений в коде)

```bash
cd /var/www/pickleplay
git pull
bash deploy-to-vps-build-and-restart.sh
```

### Полезные команды PM2

```bash
pm2 status          # статус процесса
pm2 logs pickleplay # логи в реальном времени
pm2 reload pickleplay  # zero-downtime перезапуск
```

---

## Команды

```bash
npm run dev      # Dev-сервер (http://localhost:3000)
npm run build    # Production build + type check
npm run lint     # ESLint проверка
npm run start    # Запуск production build локально
```

---

## Структура проекта

```
app/
  /                    # Главная (Hero + CTA)
  /games               # Лента открытых игр (ISR 30s)
  /games/[id]          # Детали игры + запись
  /games/new           # Создать игру (protected)
  /map                 # Интерактивная карта кортов (Yandex Maps)
  /courts              # Список кортов с фильтрами
  /about               # О пиклболе
  /profile             # Профиль игрока (protected)
  /auth                # Вход / регистрация

components/            # UI компоненты
features/              # Бизнес-логика (auth, games, courts, map)
lib/supabase/          # Supabase клиенты (server / browser / service-role)
supabase/              # Миграции, seed, Edge Functions
types/                 # TypeScript типы
```

---

## Авторизация (MVP)

Используется кастомная cookie-сессия (**без Supabase Auth**):

1. Пользователь вводит Имя + @Telegram
2. Upsert в таблицу `profiles` по `telegram_username` (через service role)
3. UUID профиля сохраняется в `httpOnly` cookie `pp_profile_id` на 30 дней
4. Middleware защищает `/games/new`, `/profile`
5. Server Actions читают cookie и выполняют write через service role client

---

## Производительность

| Метрика | Значение |
|---------|---------|
| First Load JS (shared) | 87 KB gzipped |
| `/games` bundle | 164 KB |
| `/map` bundle | 134 KB |
| ISR revalidate | 30s |

---

## Известные ограничения MVP

- Edge Function `join-game` требует Supabase Auth JWT (несовместима с cookie-auth MVP; используется Server Action как замена)
- Уведомления в Telegram при записи — следующий этап
