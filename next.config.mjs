/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output — минимальная сборка для деплоя на VPS без node_modules
  output: "standalone",

  // Разрешаем изображения из Supabase Storage
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
