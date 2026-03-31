#!/bin/bash
# Скрипт обновления приложения на VPS.
# Запускать на сервере из директории /var/www/pickleplay после git pull.
# Использование: bash deploy-to-vps-build-and-restart.sh

set -e  # Остановить при любой ошибке

echo "▶ Установка зависимостей..."
npm ci --omit=dev

echo "▶ Сборка Next.js (standalone)..."
npm run build

echo "▶ Копирование статики в standalone output..."
cp -r .next/static .next/standalone/.next/static
cp -r public       .next/standalone/public

echo "▶ Создание директории логов..."
mkdir -p /var/log/pickleplay

echo "▶ Перезапуск PM2..."
pm2 reload pm2-ecosystem-production-config.cjs --update-env \
  || pm2 start pm2-ecosystem-production-config.cjs

echo "▶ Сохранение процесса PM2..."
pm2 save

echo "✓ Деплой завершён. Статус:"
pm2 status pickleplay
