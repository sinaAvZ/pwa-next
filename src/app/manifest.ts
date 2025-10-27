import type { MetadataRoute } from "next";

/**
 * تنظیمات Web App Manifest
 * این فایل اطلاعات لازم برای تبدیل سایت به یک PWA را فراهم می‌کند
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    // نام کامل اپلیکیشن
    name: "PWA Demo App",
    // نام کوتاه (برای نمایش در home screen)
    short_name: "PWA Demo",
    // توضیحات اپلیکیشن
    description: "A comprehensive Progressive Web App demonstrating all PWA features",
    // اولین صفحه‌ای که هنگام باز کردن اپلیکیشن نمایش داده می‌شود
    start_url: "/",
    // نحوه نمایش اپلیکیشن (standalone = بدون UI مرورگر)
    display: "standalone",
    // جهت گیری صفحه (portrait = عمودی)
    orientation: "portrait-primary",
    // رنگ پس‌زمینه (قبل از بارگذاری کامل)
    background_color: "#ffffff",
    // رنگ تم اپلیکیشن
    theme_color: "#3b82f6",
    // دامنه‌هایی که اپلیکیشن کنترل می‌کند
    scope: "/",
    // دسته‌بندی‌های اپلیکیشن در استورها
    categories: ["productivity", "utilities"],
    // زبان پیش‌فرض
    lang: "en",
    // آیکون‌های اپلیکیشن با اندازه‌های مختلف
    icons: [
      {
        src: "/favicon/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
        purpose: "any", // برای همه کاربردها
      },
      {
        src: "/favicon/web-app-manifest-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/favicon/web-app-manifest-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
