import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 远程访问时放行 HMR WebSocket 的跨站 Origin 检查（next dev 默认仅允许 localhost）。
  // 当从非 localhost 域名访问开发服务器时，/_next/hmr 的 WebSocket 升级会被拦截，
  // 需在此登记访问域名；如访问域名前缀变化，可追加 "**.181.94" 之类的通配模式。
  allowedDevOrigins: ["ovhWyH8K2136.181.94", "**.181.94"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
