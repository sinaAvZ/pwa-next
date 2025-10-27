import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // تنظیمات برای PWA و Service Worker
  // این تنظیمات اطمینان می‌دهند که service worker به درستی سرو می‌شود
  async headers() {
    return [
      {
        // Apply headers to the service worker file
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate", // Service worker را cache نکن
          },
          {
            key: "Service-Worker-Allowed",
            value: "/", // اجازه می‌دهد service worker کل سایت را کنترل کند
          },
        ],
      },
      {
        // Apply headers to manifest file
        source: "/manifest.webmanifest",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable", // Manifest را cache کن
          },
        ],
      },
    ];
  },
};

export default nextConfig;
