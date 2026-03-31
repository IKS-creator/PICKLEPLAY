/**
 * PM2 ecosystem config — управление процессом Next.js на VPS.
 * Запуск: pm2 start ecosystem.config.cjs
 * Обновление: pm2 reload pickleplay
 */

module.exports = {
  apps: [
    {
      name: "pickleplay",
      // Standalone сервер Next.js — не требует node_modules проекта
      script: ".next/standalone/server.js",
      instances: 1,
      exec_mode: "fork",
      // Переменные окружения — задаются в .env.production на сервере
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "0.0.0.0",
      },
      // Авто-рестарт при крэше
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      // Логи
      out_file: "/var/log/pickleplay/out.log",
      error_file: "/var/log/pickleplay/error.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};
