import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

// بارگذاری فونت‌های Geist
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// تنظیمات متادیتا برای PWA
export const metadata: Metadata = {
  title: "PWA Demo App",
  description: "A comprehensive Progressive Web App demonstrating all PWA features",
  manifest: "/manifest.webmanifest", // لینک به فایل manifest
  themeColor: "#3b82f6", // رنگ تم برای نوار وضعیت
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no", // تنظیمات viewport
  appleWebApp: {
    capable: true, // قابلیت نصب روی iOS
    statusBarStyle: "default", // استایل نوار وضعیت iOS
    title: "PWA Demo",
  },
  other: {
    "mobile-web-app-capable": "yes", // قابلیت نصب روی موبایل
    "apple-mobile-web-app-capable": "yes", // قابلیت نصب روی iOS
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {/* کامپوننت ثبت Service Worker */}
        {/* این کامپوننت باید در root layout قرار گیرد تا در تمام صفحات فعال باشد */}
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
